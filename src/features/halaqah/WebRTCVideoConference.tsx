import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Alert,
  Modal,
  TextInput,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Dimensions,
  ActivityIndicator,
} from 'react-native';
import {
  RTCPeerConnection,
  RTCView,
  RTCIceCandidate,
  RTCSessionDescription,
  mediaDevices,
  MediaStream,
} from 'react-native-webrtc';
import { Ionicons } from '@expo/vector-icons';
import { Audio } from 'expo-av';
import { useAuth } from '@/contexts/AuthContext';
import io from 'socket.io-client';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

interface Participant {
  id: string;
  name: string;
  role: 'teacher' | 'student' | 'assistant';
  stream?: MediaStream;
  isAudioEnabled: boolean;
  isVideoEnabled: boolean;
  isSpeaking: boolean;
  hasRaisedHand: boolean;
}

interface ChatMessage {
  id: string;
  userId: string;
  userName: string;
  message: string;
  timestamp: Date;
  isAnnouncement?: boolean;
}

interface SessionProps {
  sessionId: string;
  roomId: string;
  sessionTitle: string;
  teacherName: string;
  onLeave: () => void;
}

export const WebRTCVideoConference: React.FC<SessionProps> = ({
  sessionId,
  roomId,
  sessionTitle,
  teacherName,
  onLeave,
}) => {
  const { user } = useAuth();
  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const [participants, setParticipants] = useState<Map<string, Participant>>(new Map());
  const [isAudioEnabled, setIsAudioEnabled] = useState(true);
  const [isVideoEnabled, setIsVideoEnabled] = useState(true);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [isParticipantsOpen, setIsParticipantsOpen] = useState(false);
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const [hasRaisedHand, setHasRaisedHand] = useState(false);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [isConnecting, setIsConnecting] = useState(true);
  const [selectedParticipant, setSelectedParticipant] = useState<string | null>(null);
  const [isInBreakoutRoom, setIsInBreakoutRoom] = useState(false);
  const [connectionQuality, setConnectionQuality] = useState<'good' | 'moderate' | 'poor'>('good');

  const socketRef = useRef<any>(null);
  const peerConnections = useRef<Map<string, RTCPeerConnection>>(new Map());
  const chatScrollRef = useRef<ScrollView>(null);

  const configuration = {
    iceServers: [
      { urls: 'stun:stun.l.google.com:19302' },
      { urls: 'stun:stun1.l.google.com:19302' },
    ],
  };

  // Initialize WebRTC
  useEffect(() => {
    initializeWebRTC();
    connectToSignalingServer();

    return () => {
      cleanup();
    };
  }, []);

  const initializeWebRTC = async () => {
    try {
      // Request permissions and get media stream
      const stream = await mediaDevices.getUserMedia({
        audio: true,
        video: {
          facingMode: 'user',
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
      });

      setLocalStream(stream);
      setIsConnecting(false);

      // Add self as participant
      const selfParticipant: Participant = {
        id: user?.id || 'self',
        name: user?.name || 'You',
        role: user?.role === 'teacher' ? 'teacher' : 'student',
        stream,
        isAudioEnabled: true,
        isVideoEnabled: true,
        isSpeaking: false,
        hasRaisedHand: false,
      };

      setParticipants(new Map([['self', selfParticipant]]));
    } catch (error) {
      console.error('Error initializing WebRTC:', error);
      Alert.alert('Error', 'Failed to access camera/microphone');
    }
  };

  const connectToSignalingServer = () => {
    // Connect to WebSocket signaling server
    socketRef.current = io(process.env.EXPO_PUBLIC_WEBSOCKET_URL || 'ws://localhost:3001', {
      query: {
        roomId,
        userId: user?.id,
        userName: user?.name,
        userRole: user?.role,
      },
    });

    socketRef.current.on('user-joined', handleUserJoined);
    socketRef.current.on('user-left', handleUserLeft);
    socketRef.current.on('offer', handleOffer);
    socketRef.current.on('answer', handleAnswer);
    socketRef.current.on('ice-candidate', handleIceCandidate);
    socketRef.current.on('chat-message', handleChatMessage);
    socketRef.current.on('hand-raised', handleHandRaised);
    socketRef.current.on('media-state-changed', handleMediaStateChanged);
  };

  const handleUserJoined = async (data: any) => {
    const { userId, userName, userRole } = data;
    
    // Create peer connection for new user
    const pc = new RTCPeerConnection(configuration);
    peerConnections.current.set(userId, pc);

    // Add local stream tracks
    if (localStream) {
      localStream.getTracks().forEach(track => {
        pc.addTrack(track, localStream);
      });
    }

    // Handle remote stream
    pc.ontrack = (event) => {
      const [remoteStream] = event.streams;
      
      const newParticipant: Participant = {
        id: userId,
        name: userName,
        role: userRole,
        stream: remoteStream,
        isAudioEnabled: true,
        isVideoEnabled: true,
        isSpeaking: false,
        hasRaisedHand: false,
      };

      setParticipants(prev => new Map(prev).set(userId, newParticipant));
    };

    // Create and send offer
    const offer = await pc.createOffer();
    await pc.setLocalDescription(offer);
    
    socketRef.current.emit('offer', {
      offer,
      to: userId,
    });
  };

  const handleUserLeft = (data: any) => {
    const { userId } = data;
    
    // Close peer connection
    const pc = peerConnections.current.get(userId);
    if (pc) {
      pc.close();
      peerConnections.current.delete(userId);
    }

    // Remove participant
    setParticipants(prev => {
      const updated = new Map(prev);
      updated.delete(userId);
      return updated;
    });
  };

  const handleOffer = async (data: any) => {
    const { offer, from } = data;
    
    const pc = peerConnections.current.get(from);
    if (!pc) return;

    await pc.setRemoteDescription(new RTCSessionDescription(offer));
    
    const answer = await pc.createAnswer();
    await pc.setLocalDescription(answer);
    
    socketRef.current.emit('answer', {
      answer,
      to: from,
    });
  };

  const handleAnswer = async (data: any) => {
    const { answer, from } = data;
    
    const pc = peerConnections.current.get(from);
    if (!pc) return;

    await pc.setRemoteDescription(new RTCSessionDescription(answer));
  };

  const handleIceCandidate = async (data: any) => {
    const { candidate, from } = data;
    
    const pc = peerConnections.current.get(from);
    if (!pc) return;

    await pc.addIceCandidate(new RTCIceCandidate(candidate));
  };

  const handleChatMessage = (data: any) => {
    const message: ChatMessage = {
      id: Date.now().toString(),
      userId: data.userId,
      userName: data.userName,
      message: data.message,
      timestamp: new Date(data.timestamp),
      isAnnouncement: data.isAnnouncement,
    };

    setChatMessages(prev => [...prev, message]);
    
    // Auto-scroll to bottom
    setTimeout(() => {
      chatScrollRef.current?.scrollToEnd({ animated: true });
    }, 100);
  };

  const handleHandRaised = (data: any) => {
    const { userId, raised } = data;
    
    setParticipants(prev => {
      const updated = new Map(prev);
      const participant = updated.get(userId);
      if (participant) {
        participant.hasRaisedHand = raised;
      }
      return updated;
    });
  };

  const handleMediaStateChanged = (data: any) => {
    const { userId, audio, video } = data;
    
    setParticipants(prev => {
      const updated = new Map(prev);
      const participant = updated.get(userId);
      if (participant) {
        participant.isAudioEnabled = audio;
        participant.isVideoEnabled = video;
      }
      return updated;
    });
  };

  const toggleAudio = () => {
    if (localStream) {
      localStream.getAudioTracks().forEach(track => {
        track.enabled = !isAudioEnabled;
      });
      setIsAudioEnabled(!isAudioEnabled);
      
      socketRef.current.emit('media-state-change', {
        audio: !isAudioEnabled,
        video: isVideoEnabled,
      });
    }
  };

  const toggleVideo = () => {
    if (localStream) {
      localStream.getVideoTracks().forEach(track => {
        track.enabled = !isVideoEnabled;
      });
      setIsVideoEnabled(!isVideoEnabled);
      
      socketRef.current.emit('media-state-change', {
        audio: isAudioEnabled,
        video: !isVideoEnabled,
      });
    }
  };

  const toggleRaiseHand = () => {
    const newState = !hasRaisedHand;
    setHasRaisedHand(newState);
    
    socketRef.current.emit('raise-hand', {
      raised: newState,
    });
  };

  const sendChatMessage = () => {
    if (!newMessage.trim()) return;

    socketRef.current.emit('chat-message', {
      message: newMessage,
      timestamp: new Date().toISOString(),
    });

    setNewMessage('');
  };

  const leaveSession = () => {
    Alert.alert(
      'Leave Session',
      'Are you sure you want to leave this halaqah?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Leave',
          style: 'destructive',
          onPress: () => {
            cleanup();
            onLeave();
          },
        },
      ]
    );
  };

  const cleanup = () => {
    // Close all peer connections
    peerConnections.current.forEach(pc => pc.close());
    peerConnections.current.clear();

    // Stop local stream
    if (localStream) {
      localStream.getTracks().forEach(track => track.stop());
    }

    // Disconnect socket
    if (socketRef.current) {
      socketRef.current.disconnect();
    }
  };

  const renderParticipantVideo = (participant: Participant, isLarge: boolean = false) => {
    const videoStyle = isLarge
      ? { width: screenWidth, height: screenHeight * 0.6 }
      : { width: screenWidth / 2 - 10, height: 200 };

    return (
      <TouchableOpacity
        key={participant.id}
        style={[
          styles.videoContainer,
          videoStyle,
          selectedParticipant === participant.id && styles.selectedVideo,
        ]}
        onPress={() => setSelectedParticipant(
          selectedParticipant === participant.id ? null : participant.id
        )}
      >
        {participant.stream && participant.isVideoEnabled ? (
          <RTCView
            streamURL={participant.stream.toURL()}
            style={styles.video}
            objectFit="cover"
            mirror={participant.id === 'self'}
          />
        ) : (
          <View style={[styles.video, styles.noVideo]}>
            <Ionicons name="person-circle" size={60} color="#9CA3AF" />
          </View>
        )}
        
        <View style={styles.participantInfo}>
          <View style={styles.nameContainer}>
            <Text style={styles.participantName}>{participant.name}</Text>
            {participant.role === 'teacher' && (
              <View style={styles.teacherBadge}>
                <Text style={styles.teacherBadgeText}>Teacher</Text>
              </View>
            )}
          </View>
          
          <View style={styles.statusIcons}>
            {!participant.isAudioEnabled && (
              <Ionicons name="mic-off" size={16} color="#EF4444" />
            )}
            {participant.hasRaisedHand && (
              <Ionicons name="hand-left" size={16} color="#F59E0B" />
            )}
            {participant.isSpeaking && (
              <Ionicons name="volume-high" size={16} color="#10B981" />
            )}
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.sessionInfo}>
          <Text style={styles.sessionTitle} numberOfLines={1}>{sessionTitle}</Text>
          <Text style={styles.teacherName}>with {teacherName}</Text>
        </View>
        
        <View style={styles.headerActions}>
          <TouchableOpacity
            style={styles.headerButton}
            onPress={() => setIsParticipantsOpen(true)}
          >
            <Ionicons name="people" size={24} color="#FFFFFF" />
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{participants.size}</Text>
            </View>
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.leaveButton} onPress={leaveSession}>
            <Text style={styles.leaveButtonText}>Leave</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Main Video Area */}
      <ScrollView style={styles.videoGrid} contentContainerStyle={styles.videoGridContent}>
        {isConnecting ? (
          <View style={styles.connectingContainer}>
            <ActivityIndicator size="large" color="#059669" />
            <Text style={styles.connectingText}>Connecting to halaqah...</Text>
          </View>
        ) : (
          Array.from(participants.values()).map(participant => 
            renderParticipantVideo(
              participant,
              selectedParticipant === participant.id || participants.size === 1
            )
          )
        )}
      </ScrollView>

      {/* Control Bar */}
      <View style={styles.controlBar}>
        <TouchableOpacity
          style={[styles.controlButton, !isAudioEnabled && styles.controlButtonOff]}
          onPress={toggleAudio}
        >
          <Ionicons
            name={isAudioEnabled ? 'mic' : 'mic-off'}
            size={24}
            color="#FFFFFF"
          />
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.controlButton, !isVideoEnabled && styles.controlButtonOff]}
          onPress={toggleVideo}
        >
          <Ionicons
            name={isVideoEnabled ? 'videocam' : 'videocam-off'}
            size={24}
            color="#FFFFFF"
          />
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.controlButton, hasRaisedHand && styles.controlButtonActive]}
          onPress={toggleRaiseHand}
        >
          <Ionicons name="hand-left" size={24} color="#FFFFFF" />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.controlButton}
          onPress={() => setIsChatOpen(true)}
        >
          <Ionicons name="chatbubbles" size={24} color="#FFFFFF" />
          {chatMessages.length > 0 && (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{chatMessages.length}</Text>
            </View>
          )}
        </TouchableOpacity>

        {user?.role === 'teacher' && (
          <TouchableOpacity
            style={[styles.controlButton, isScreenSharing && styles.controlButtonActive]}
            onPress={() => setIsScreenSharing(!isScreenSharing)}
          >
            <Ionicons name="desktop" size={24} color="#FFFFFF" />
          </TouchableOpacity>
        )}
      </View>

      {/* Chat Modal */}
      <Modal
        visible={isChatOpen}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setIsChatOpen(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.modalContainer}
        >
          <View style={styles.chatModal}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Chat</Text>
              <TouchableOpacity onPress={() => setIsChatOpen(false)}>
                <Ionicons name="close" size={24} color="#6B7280" />
              </TouchableOpacity>
            </View>

            <ScrollView
              ref={chatScrollRef}
              style={styles.chatMessages}
              contentContainerStyle={styles.chatMessagesContent}
            >
              {chatMessages.map(msg => (
                <View
                  key={msg.id}
                  style={[
                    styles.chatMessage,
                    msg.userId === user?.id && styles.ownMessage,
                    msg.isAnnouncement && styles.announcementMessage,
                  ]}
                >
                  <Text style={styles.chatAuthor}>{msg.userName}</Text>
                  <Text style={styles.chatText}>{msg.message}</Text>
                  <Text style={styles.chatTime}>
                    {new Date(msg.timestamp).toLocaleTimeString('en-US', {
                      hour: 'numeric',
                      minute: '2-digit',
                    })}
                  </Text>
                </View>
              ))}
            </ScrollView>

            <View style={styles.chatInput}>
              <TextInput
                style={styles.messageInput}
                placeholder="Type a message..."
                value={newMessage}
                onChangeText={setNewMessage}
                multiline
                maxLength={500}
              />
              <TouchableOpacity
                style={styles.sendButton}
                onPress={sendChatMessage}
                disabled={!newMessage.trim()}
              >
                <Ionicons name="send" size={20} color="#FFFFFF" />
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* Participants Modal */}
      <Modal
        visible={isParticipantsOpen}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setIsParticipantsOpen(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.participantsModal}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                Participants ({participants.size})
              </Text>
              <TouchableOpacity onPress={() => setIsParticipantsOpen(false)}>
                <Ionicons name="close" size={24} color="#6B7280" />
              </TouchableOpacity>
            </View>

            <FlatList
              data={Array.from(participants.values())}
              keyExtractor={item => item.id}
              renderItem={({ item }) => (
                <View style={styles.participantItem}>
                  <View style={styles.participantDetails}>
                    <Text style={styles.participantItemName}>{item.name}</Text>
                    {item.role === 'teacher' && (
                      <View style={styles.teacherBadge}>
                        <Text style={styles.teacherBadgeText}>Teacher</Text>
                      </View>
                    )}
                  </View>
                  
                  <View style={styles.participantIcons}>
                    {!item.isAudioEnabled && (
                      <Ionicons name="mic-off" size={18} color="#EF4444" />
                    )}
                    {!item.isVideoEnabled && (
                      <Ionicons name="videocam-off" size={18} color="#EF4444" />
                    )}
                    {item.hasRaisedHand && (
                      <Ionicons name="hand-left" size={18} color="#F59E0B" />
                    )}
                  </View>
                </View>
              )}
            />
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = {
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: 'rgba(0,0,0,0.8)',
  },
  sessionInfo: {
    flex: 1,
  },
  sessionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  teacherName: {
    fontSize: 14,
    color: '#9CA3AF',
    marginTop: 2,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  headerButton: {
    position: 'relative',
  },
  leaveButton: {
    backgroundColor: '#DC2626',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  leaveButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  badge: {
    position: 'absolute',
    top: -4,
    right: -4,
    backgroundColor: '#059669',
    borderRadius: 10,
    minWidth: 18,
    height: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '600',
  },
  videoGrid: {
    flex: 1,
  },
  videoGridContent: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: 5,
    gap: 10,
  },
  videoContainer: {
    borderRadius: 12,
    overflow: 'hidden',
    position: 'relative',
  },
  video: {
    flex: 1,
    backgroundColor: '#1F2937',
  },
  noVideo: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  selectedVideo: {
    borderWidth: 3,
    borderColor: '#059669',
  },
  participantInfo: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0,0,0,0.6)',
    padding: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  nameContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  participantName: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '500',
  },
  teacherBadge: {
    backgroundColor: '#059669',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  teacherBadgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '600',
  },
  statusIcons: {
    flexDirection: 'row',
    gap: 6,
  },
  connectingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  connectingText: {
    color: '#FFFFFF',
    fontSize: 16,
    marginTop: 12,
  },
  controlBar: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    backgroundColor: 'rgba(0,0,0,0.8)',
    gap: 16,
  },
  controlButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#374151',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  controlButtonOff: {
    backgroundColor: '#DC2626',
  },
  controlButtonActive: {
    backgroundColor: '#059669',
  },
  modalContainer: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  chatModal: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    height: screenHeight * 0.7,
  },
  participantsModal: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    height: screenHeight * 0.5,
    marginTop: 'auto',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
  },
  chatMessages: {
    flex: 1,
    padding: 16,
  },
  chatMessagesContent: {
    gap: 12,
  },
  chatMessage: {
    backgroundColor: '#F3F4F6',
    padding: 12,
    borderRadius: 12,
    maxWidth: '80%',
  },
  ownMessage: {
    backgroundColor: '#059669',
    alignSelf: 'flex-end',
  },
  announcementMessage: {
    backgroundColor: '#FEF3C7',
    maxWidth: '100%',
  },
  chatAuthor: {
    fontSize: 12,
    fontWeight: '600',
    color: '#6B7280',
    marginBottom: 4,
  },
  chatText: {
    fontSize: 14,
    color: '#111827',
  },
  chatTime: {
    fontSize: 10,
    color: '#9CA3AF',
    marginTop: 4,
  },
  chatInput: {
    flexDirection: 'row',
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
    gap: 12,
  },
  messageInput: {
    flex: 1,
    backgroundColor: '#F3F4F6',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 8,
    maxHeight: 100,
    fontSize: 14,
  },
  sendButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#059669',
    justifyContent: 'center',
    alignItems: 'center',
  },
  participantItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  participantDetails: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  participantItemName: {
    fontSize: 16,
    color: '#111827',
  },
  participantIcons: {
    flexDirection: 'row',
    gap: 8,
  },
};