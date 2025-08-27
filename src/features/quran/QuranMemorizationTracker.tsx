import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Audio } from 'expo-av';
import { Ionicons } from '@expo/vector-icons';
import Slider from '@react-native-community/slider';
import { useTheme } from '../../lib/use-theme-config';

const { width } = Dimensions.get('window');

interface Ayah {
  number: number;
  arabic: string;
  translation: string;
  transliteration: string;
  audioUrl?: string;
  memorizationLevel: number;
  isPlaying?: boolean;
}

interface QuranMemorizationTrackerProps {
  surahNumber: number;
  surahName: string;
  surahNameArabic: string;
  totalAyahs: number;
}

export const QuranMemorizationTracker: React.FC<QuranMemorizationTrackerProps> = ({
  surahNumber,
  surahName,
  surahNameArabic,
  totalAyahs,
}) => {
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  
  // State
  const [ayahs, setAyahs] = useState<Ayah[]>([]);
  const [currentAyah, setCurrentAyah] = useState(1);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [playbackProgress, setPlaybackProgress] = useState(0);
  const [playbackDuration, setPlaybackDuration] = useState(0);
  const [selectedQari, setSelectedQari] = useState('Mishary Rashid Alafasy');
  const [repeatMode, setRepeatMode] = useState<'none' | 'ayah' | 'range'>('none');
  const [repeatCount, setRepeatCount] = useState(3);
  const [showTranslation, setShowTranslation] = useState(true);
  const [showTransliteration, setShowTransliteration] = useState(false);
  const [loading, setLoading] = useState(true);
  const [sessionStartTime, setSessionStartTime] = useState<Date | null>(null);
  
  // Audio refs
  const sound = useRef<Audio.Sound | null>(null);
  const recording = useRef<Audio.Recording | null>(null);
  
  // Available Qaris
  const qaris = [
    'Mishary Rashid Alafasy',
    'Abdul Rahman Al-Sudais',
    'Saad Al-Ghamdi',
    'Maher Al-Muaiqly',
    'Abdullah Basfar',
  ];
  
  useEffect(() => {
    loadSurahData();
    startSession();
    
    return () => {
      cleanupAudio();
      endSession();
    };
  }, [surahNumber]);
  
  const loadSurahData = async () => {
    try {
      setLoading(true);
      // In production, fetch from API
      // const response = await api.getSurah(surahNumber);
      
      // Mock data for demonstration
      const mockAyahs: Ayah[] = Array.from({ length: Math.min(7, totalAyahs) }, (_, i) => ({
        number: i + 1,
        arabic: 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ',
        translation: 'In the name of Allah, the Most Gracious, the Most Merciful',
        transliteration: 'Bismillah ir-Rahman ir-Raheem',
        audioUrl: `https://example.com/audio/${surahNumber}/${i + 1}.mp3`,
        memorizationLevel: Math.random() * 100,
      }));
      
      setAyahs(mockAyahs);
    } catch (error) {
      Alert.alert('Error', 'Failed to load surah data');
    } finally {
      setLoading(false);
    }
  };
  
  const startSession = () => {
    setSessionStartTime(new Date());
    // Track session start in API
  };
  
  const endSession = () => {
    if (sessionStartTime) {
      const duration = Math.floor((Date.now() - sessionStartTime.getTime()) / 60000);
      // Track session end in API with duration
    }
  };
  
  const cleanupAudio = async () => {
    if (sound.current) {
      await sound.current.unloadAsync();
      sound.current = null;
    }
    if (recording.current) {
      await recording.current.stopAndUnloadAsync();
      recording.current = null;
    }
  };
  
  const playAyah = async (ayahNumber: number) => {
    try {
      await cleanupAudio();
      
      const { sound: newSound } = await Audio.Sound.createAsync(
        { uri: ayahs[ayahNumber - 1].audioUrl! },
        { shouldPlay: true },
        onPlaybackStatusUpdate
      );
      
      sound.current = newSound;
      setIsPlaying(true);
      setCurrentAyah(ayahNumber);
    } catch (error) {
      Alert.alert('Error', 'Failed to play audio');
    }
  };
  
  const onPlaybackStatusUpdate = (status: any) => {
    if (status.isLoaded) {
      setPlaybackProgress(status.positionMillis);
      setPlaybackDuration(status.durationMillis);
      
      if (status.didJustFinish) {
        handlePlaybackFinished();
      }
    }
  };
  
  const handlePlaybackFinished = () => {
    if (repeatMode === 'ayah' && repeatCount > 0) {
      setRepeatCount(repeatCount - 1);
      playAyah(currentAyah);
    } else if (repeatMode === 'range' && currentAyah < ayahs.length) {
      playAyah(currentAyah + 1);
    } else {
      setIsPlaying(false);
      setRepeatCount(3);
    }
  };
  
  const togglePlayPause = async () => {
    if (sound.current) {
      if (isPlaying) {
        await sound.current.pauseAsync();
        setIsPlaying(false);
      } else {
        await sound.current.playAsync();
        setIsPlaying(true);
      }
    } else {
      playAyah(currentAyah);
    }
  };
  
  const startRecording = async () => {
    try {
      await Audio.requestPermissionsAsync();
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
      });
      
      const { recording: newRecording } = await Audio.Recording.createAsync(
        Audio.RecordingOptionsPresets.HIGH_QUALITY
      );
      
      recording.current = newRecording;
      setIsRecording(true);
    } catch (error) {
      Alert.alert('Error', 'Failed to start recording');
    }
  };
  
  const stopRecording = async () => {
    if (recording.current) {
      setIsRecording(false);
      await recording.current.stopAndUnloadAsync();
      const uri = recording.current.getURI();
      
      // Upload recording for analysis
      if (uri) {
        analyzeRecording(uri);
      }
      
      recording.current = null;
    }
  };
  
  const analyzeRecording = async (uri: string) => {
    // In production, send to API for Tajweed analysis
    Alert.alert('Recording Saved', 'Your recitation has been saved for review');
  };
  
  const updateMemorizationLevel = (ayahNumber: number, level: number) => {
    setAyahs(prev =>
      prev.map(a =>
        a.number === ayahNumber ? { ...a, memorizationLevel: level } : a
      )
    );
    
    // Update in API
  };
  
  const renderAyahCard = (ayah: Ayah) => {
    const isCurrentAyah = currentAyah === ayah.number;
    
    return (
      <TouchableOpacity
        key={ayah.number}
        style={[
          styles.ayahCard,
          isDark && styles.darkCard,
          isCurrentAyah && styles.activeAyah,
        ]}
        onPress={() => setCurrentAyah(ayah.number)}
        activeOpacity={0.8}
      >
        <View style={styles.ayahHeader}>
          <View style={styles.ayahNumber}>
            <Text style={styles.ayahNumberText}>{ayah.number}</Text>
          </View>
          
          <View style={styles.ayahActions}>
            <TouchableOpacity
              onPress={() => playAyah(ayah.number)}
              style={styles.actionButton}
            >
              <Ionicons
                name={isCurrentAyah && isPlaying ? 'pause' : 'play'}
                size={20}
                color="#4CAF50"
              />
            </TouchableOpacity>
            
            <TouchableOpacity
              onPress={() => {/* Toggle bookmark */}}
              style={styles.actionButton}
            >
              <Ionicons name="bookmark-outline" size={20} color="#FF9800" />
            </TouchableOpacity>
          </View>
        </View>
        
        <Text style={[styles.arabicText, isDark && styles.darkText]}>
          {ayah.arabic}
        </Text>
        
        {showTransliteration && (
          <Text style={[styles.transliterationText, isDark && styles.darkSubtext]}>
            {ayah.transliteration}
          </Text>
        )}
        
        {showTranslation && (
          <Text style={[styles.translationText, isDark && styles.darkSubtext]}>
            {ayah.translation}
          </Text>
        )}
        
        <View style={styles.memorizationProgress}>
          <Text style={[styles.progressLabel, isDark && styles.darkSubtext]}>
            Memorization Level: {Math.round(ayah.memorizationLevel)}%
          </Text>
          <View style={styles.progressBar}>
            <LinearGradient
              colors={
                ayah.memorizationLevel >= 80
                  ? ['#4CAF50', '#45a049']
                  : ayah.memorizationLevel >= 50
                  ? ['#FFC107', '#ffb300']
                  : ['#FF9800', '#fb8c00']
              }
              style={[styles.progressFill, { width: `${ayah.memorizationLevel}%` }]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
            />
          </View>
        </View>
        
        <View style={styles.memorizationActions}>
          <TouchableOpacity
            style={[styles.memButton, styles.poorButton]}
            onPress={() => updateMemorizationLevel(ayah.number, 25)}
          >
            <Text style={styles.memButtonText}>Poor</Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={[styles.memButton, styles.goodButton]}
            onPress={() => updateMemorizationLevel(ayah.number, 50)}
          >
            <Text style={styles.memButtonText}>Good</Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={[styles.memButton, styles.excellentButton]}
            onPress={() => updateMemorizationLevel(ayah.number, 100)}
          >
            <Text style={styles.memButtonText}>Excellent</Text>
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    );
  };
  
  const renderAudioControls = () => (
    <View style={[styles.audioControls, isDark && styles.darkCard]}>
      <View style={styles.qariSelector}>
        <Text style={[styles.qariLabel, isDark && styles.darkText]}>Qari:</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {qaris.map(qari => (
            <TouchableOpacity
              key={qari}
              style={[
                styles.qariChip,
                selectedQari === qari && styles.selectedQariChip,
              ]}
              onPress={() => setSelectedQari(qari)}
            >
              <Text
                style={[
                  styles.qariName,
                  selectedQari === qari && styles.selectedQariName,
                ]}
              >
                {qari}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>
      
      <View style={styles.playbackControls}>
        <TouchableOpacity
          onPress={() => currentAyah > 1 && setCurrentAyah(currentAyah - 1)}
          disabled={currentAyah === 1}
        >
          <Ionicons
            name="play-skip-back"
            size={24}
            color={currentAyah === 1 ? '#ccc' : '#4CAF50'}
          />
        </TouchableOpacity>
        
        <TouchableOpacity
          style={styles.playButton}
          onPress={togglePlayPause}
        >
          <LinearGradient
            colors={['#4CAF50', '#45a049']}
            style={styles.playButtonGradient}
          >
            <Ionicons
              name={isPlaying ? 'pause' : 'play'}
              size={30}
              color="#fff"
            />
          </LinearGradient>
        </TouchableOpacity>
        
        <TouchableOpacity
          onPress={() => currentAyah < ayahs.length && setCurrentAyah(currentAyah + 1)}
          disabled={currentAyah === ayahs.length}
        >
          <Ionicons
            name="play-skip-forward"
            size={24}
            color={currentAyah === ayahs.length ? '#ccc' : '#4CAF50'}
          />
        </TouchableOpacity>
      </View>
      
      {isPlaying && (
        <View style={styles.progressSlider}>
          <Text style={[styles.timeText, isDark && styles.darkSubtext]}>
            {formatTime(playbackProgress)}
          </Text>
          <Slider
            style={styles.slider}
            minimumValue={0}
            maximumValue={playbackDuration}
            value={playbackProgress}
            onSlidingComplete={async (value) => {
              if (sound.current) {
                await sound.current.setPositionAsync(value);
              }
            }}
            minimumTrackTintColor="#4CAF50"
            maximumTrackTintColor="#ccc"
            thumbTintColor="#4CAF50"
          />
          <Text style={[styles.timeText, isDark && styles.darkSubtext]}>
            {formatTime(playbackDuration)}
          </Text>
        </View>
      )}
      
      <View style={styles.controlOptions}>
        <TouchableOpacity
          style={[
            styles.optionButton,
            repeatMode === 'ayah' && styles.activeOption,
          ]}
          onPress={() => setRepeatMode(repeatMode === 'ayah' ? 'none' : 'ayah')}
        >
          <Ionicons
            name="repeat"
            size={20}
            color={repeatMode === 'ayah' ? '#4CAF50' : '#666'}
          />
          <Text
            style={[
              styles.optionText,
              repeatMode === 'ayah' && styles.activeOptionText,
            ]}
          >
            Repeat Ayah
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[
            styles.optionButton,
            showTransliteration && styles.activeOption,
          ]}
          onPress={() => setShowTransliteration(!showTransliteration)}
        >
          <Ionicons
            name="text"
            size={20}
            color={showTransliteration ? '#4CAF50' : '#666'}
          />
          <Text
            style={[
              styles.optionText,
              showTransliteration && styles.activeOptionText,
            ]}
          >
            Transliteration
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[
            styles.optionButton,
            showTranslation && styles.activeOption,
          ]}
          onPress={() => setShowTranslation(!showTranslation)}
        >
          <Ionicons
            name="language"
            size={20}
            color={showTranslation ? '#4CAF50' : '#666'}
          />
          <Text
            style={[
              styles.optionText,
              showTranslation && styles.activeOptionText,
            ]}
          >
            Translation
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
  
  const renderRecordingControls = () => (
    <View style={[styles.recordingControls, isDark && styles.darkCard]}>
      <Text style={[styles.recordingTitle, isDark && styles.darkText]}>
        Test Your Memorization
      </Text>
      
      <TouchableOpacity
        style={[
          styles.recordButton,
          isRecording && styles.recordingActive,
        ]}
        onPress={isRecording ? stopRecording : startRecording}
      >
        <LinearGradient
          colors={isRecording ? ['#f44336', '#d32f2f'] : ['#FF5722', '#E64A19']}
          style={styles.recordButtonGradient}
        >
          <Ionicons
            name={isRecording ? 'stop' : 'mic'}
            size={40}
            color="#fff"
          />
        </LinearGradient>
      </TouchableOpacity>
      
      <Text style={[styles.recordingHint, isDark && styles.darkSubtext]}>
        {isRecording
          ? 'Recording... Tap to stop'
          : 'Tap to record your recitation'}
      </Text>
    </View>
  );
  
  const formatTime = (milliseconds: number): string => {
    const seconds = Math.floor(milliseconds / 1000);
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };
  
  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#4CAF50" />
        <Text style={[styles.loadingText, isDark && styles.darkText]}>
          Loading Surah...
        </Text>
      </View>
    );
  }
  
  return (
    <SafeAreaView style={[styles.container, isDark && styles.darkContainer]}>
      <View style={styles.header}>
        <Text style={[styles.surahName, isDark && styles.darkText]}>
          {surahName}
        </Text>
        <Text style={[styles.surahNameArabic, isDark && styles.darkText]}>
          {surahNameArabic}
        </Text>
        <Text style={[styles.surahInfo, isDark && styles.darkSubtext]}>
          Surah {surahNumber} • {totalAyahs} Ayahs
        </Text>
      </View>
      
      {renderAudioControls()}
      
      <ScrollView showsVerticalScrollIndicator={false}>
        {ayahs.map(renderAyahCard)}
      </ScrollView>
      
      {renderRecordingControls()}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#666',
  },
  header: {
    alignItems: 'center',
    paddingVertical: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  surahName: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1a1a1a',
  },
  surahNameArabic: {
    fontSize: 28,
    fontFamily: 'Amiri',
    color: '#4CAF50',
    marginVertical: 5,
  },
  surahInfo: {
    fontSize: 14,
    color: '#666',
  },
  audioControls: {
    backgroundColor: '#fff',
    padding: 15,
    marginVertical: 10,
    marginHorizontal: 15,
    borderRadius: 15,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  qariSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },
  qariLabel: {
    fontSize: 14,
    fontWeight: '600',
    marginRight: 10,
    color: '#1a1a1a',
  },
  qariChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 15,
    backgroundColor: '#f0f0f0',
    marginRight: 8,
  },
  selectedQariChip: {
    backgroundColor: '#4CAF50',
  },
  qariName: {
    fontSize: 12,
    color: '#666',
  },
  selectedQariName: {
    color: '#fff',
    fontWeight: '600',
  },
  playbackControls: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 15,
  },
  playButton: {
    marginHorizontal: 20,
  },
  playButtonGradient: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
  },
  progressSlider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },
  slider: {
    flex: 1,
    height: 40,
  },
  timeText: {
    fontSize: 12,
    color: '#666',
    width: 40,
    textAlign: 'center',
  },
  controlOptions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  optionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  activeOption: {
    backgroundColor: '#e8f5e9',
    borderRadius: 10,
  },
  optionText: {
    fontSize: 12,
    color: '#666',
    marginLeft: 5,
  },
  activeOptionText: {
    color: '#4CAF50',
    fontWeight: '600',
  },
  ayahCard: {
    backgroundColor: '#fff',
    marginHorizontal: 15,
    marginVertical: 8,
    padding: 15,
    borderRadius: 15,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  activeAyah: {
    borderWidth: 2,
    borderColor: '#4CAF50',
  },
  ayahHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  ayahNumber: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#4CAF50',
    justifyContent: 'center',
    alignItems: 'center',
  },
  ayahNumberText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  ayahActions: {
    flexDirection: 'row',
  },
  actionButton: {
    padding: 5,
    marginLeft: 10,
  },
  arabicText: {
    fontSize: 24,
    fontFamily: 'Amiri',
    textAlign: 'right',
    lineHeight: 40,
    color: '#1a1a1a',
    marginBottom: 10,
  },
  transliterationText: {
    fontSize: 14,
    fontStyle: 'italic',
    color: '#666',
    marginBottom: 5,
  },
  translationText: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
    marginBottom: 10,
  },
  memorizationProgress: {
    marginVertical: 10,
  },
  progressLabel: {
    fontSize: 12,
    color: '#666',
    marginBottom: 5,
  },
  progressBar: {
    height: 8,
    backgroundColor: '#e0e0e0',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
  },
  memorizationActions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 10,
  },
  memButton: {
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 20,
  },
  poorButton: {
    backgroundColor: '#ffebee',
  },
  goodButton: {
    backgroundColor: '#fff3e0',
  },
  excellentButton: {
    backgroundColor: '#e8f5e9',
  },
  memButtonText: {
    fontSize: 12,
    fontWeight: '600',
  },
  recordingControls: {
    backgroundColor: '#fff',
    padding: 20,
    marginHorizontal: 15,
    marginVertical: 10,
    borderRadius: 15,
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  recordingTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1a1a1a',
    marginBottom: 15,
  },
  recordButton: {
    marginVertical: 10,
  },
  recordingActive: {
    transform: [{ scale: 1.1 }],
  },
  recordButtonGradient: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  recordingHint: {
    fontSize: 12,
    color: '#666',
    marginTop: 10,
  },
  // Dark mode styles
  darkContainer: {
    backgroundColor: '#121212',
  },
  darkCard: {
    backgroundColor: '#1e1e1e',
  },
  darkText: {
    color: '#fff',
  },
  darkSubtext: {
    color: '#aaa',
  },
});