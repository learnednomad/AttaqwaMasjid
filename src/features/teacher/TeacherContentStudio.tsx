import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  ActivityIndicator,
  FlatList,
  Modal,
  KeyboardAvoidingView,
  Platform,
  Image,
  Switch,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as DocumentPicker from 'expo-document-picker';
import * as ImagePicker from 'expo-image-picker';
import { Audio } from 'expo-av';
import { Video } from 'expo-av';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useAuth } from '@/contexts/AuthContext';
import api from '@/services/api';

interface ContentTemplate {
  id: string;
  name: string;
  description: string;
  templateType: string;
  structure: any;
  usageCount: number;
}

interface TeacherContent {
  id: string;
  title: string;
  description: string;
  contentType: string;
  ageGroups: string[];
  difficultyLevel: string;
  isPublished: boolean;
  viewCount: number;
  averageRating: number;
  tags: string[];
}

interface MediaAsset {
  id: string;
  title: string;
  assetType: string;
  fileUrl: string;
  thumbnailUrl?: string;
  fileSizeMb: number;
}

interface Question {
  id: string;
  questionText: string;
  questionType: string;
  options?: string[];
  correctAnswer: any;
  points: number;
  explanation?: string;
}

export const TeacherContentStudio: React.FC = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'create' | 'manage' | 'analytics'>('create');
  const [contentType, setContentType] = useState<string>('lesson');
  const [selectedTemplate, setSelectedTemplate] = useState<ContentTemplate | null>(null);
  const [templates, setTemplates] = useState<ContentTemplate[]>([]);
  const [myContent, setMyContent] = useState<TeacherContent[]>([]);
  const [mediaAssets, setMediaAssets] = useState<MediaAsset[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isMediaModalOpen, setIsMediaModalOpen] = useState(false);
  const [isQuestionBankOpen, setIsQuestionBankOpen] = useState(false);
  
  // Content creation form state
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [selectedAgeGroups, setSelectedAgeGroups] = useState<string[]>([]);
  const [difficultyLevel, setDifficultyLevel] = useState('medium');
  const [language, setLanguage] = useState('en');
  const [estimatedDuration, setEstimatedDuration] = useState('30');
  const [learningObjectives, setLearningObjectives] = useState<string[]>(['']);
  const [tags, setTags] = useState<string[]>([]);
  const [contentData, setContentData] = useState<any>({});
  const [selectedMedia, setSelectedMedia] = useState<MediaAsset[]>([]);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [isAutoSaveEnabled, setIsAutoSaveEnabled] = useState(true);

  const autoSaveTimer = useRef<NodeJS.Timeout>();

  const contentTypes = [
    { id: 'lesson', name: 'Lesson', icon: 'book' },
    { id: 'quiz', name: 'Quiz', icon: 'help-circle' },
    { id: 'assignment', name: 'Assignment', icon: 'clipboard' },
    { id: 'article', name: 'Article', icon: 'document-text' },
    { id: 'worksheet', name: 'Worksheet', icon: 'create' },
    { id: 'presentation', name: 'Presentation', icon: 'easel' },
  ];

  const ageGroups = [
    { id: 'preschool', name: 'Preschool (3-5)', color: '#FEF3C7' },
    { id: 'elementary', name: 'Elementary (6-10)', color: '#DBEAFE' },
    { id: 'middle', name: 'Middle School (11-13)', color: '#E9D5FF' },
    { id: 'high', name: 'High School (14-17)', color: '#FED7AA' },
    { id: 'adult', name: 'Adult (18+)', color: '#D1FAE5' },
  ];

  useEffect(() => {
    loadTemplates();
    loadMyContent();
    loadMediaAssets();
  }, []);

  useEffect(() => {
    if (isAutoSaveEnabled && (title || description)) {
      if (autoSaveTimer.current) {
        clearTimeout(autoSaveTimer.current);
      }
      
      autoSaveTimer.current = setTimeout(() => {
        saveDraft();
      }, 30000); // Auto-save every 30 seconds
    }

    return () => {
      if (autoSaveTimer.current) {
        clearTimeout(autoSaveTimer.current);
      }
    };
  }, [title, description, contentData, isAutoSaveEnabled]);

  const loadTemplates = async () => {
    try {
      const response = await api.get('/teacher/templates');
      setTemplates(response.data.templates);
    } catch (error) {
      console.error('Error loading templates:', error);
    }
  };

  const loadMyContent = async () => {
    try {
      const response = await api.get('/teacher/content/my');
      setMyContent(response.data.content);
    } catch (error) {
      console.error('Error loading content:', error);
    }
  };

  const loadMediaAssets = async () => {
    try {
      const response = await api.get('/teacher/media/library');
      setMediaAssets(response.data.assets);
    } catch (error) {
      console.error('Error loading media:', error);
    }
  };

  const handleTemplateSelect = (template: ContentTemplate) => {
    setSelectedTemplate(template);
    setContentData(template.structure);
    Alert.alert('Template Applied', `Using ${template.name} template`);
  };

  const handleMediaUpload = async (type: 'image' | 'video' | 'document') => {
    try {
      let result;
      
      if (type === 'image') {
        const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (!permission.granted) {
          Alert.alert('Permission needed', 'Please grant access to your photo library');
          return;
        }
        
        result = await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ImagePicker.MediaTypeOptions.Images,
          allowsEditing: true,
          quality: 0.8,
        });
        
        if (!result.canceled && result.assets[0]) {
          await uploadMedia(result.assets[0].uri, 'image');
        }
      } else if (type === 'video') {
        const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (!permission.granted) {
          Alert.alert('Permission needed', 'Please grant access to your photo library');
          return;
        }
        
        result = await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ImagePicker.MediaTypeOptions.Videos,
          allowsEditing: true,
        });
        
        if (!result.canceled && result.assets[0]) {
          await uploadMedia(result.assets[0].uri, 'video');
        }
      } else {
        result = await DocumentPicker.getDocumentAsync({
          type: ['application/pdf', 'application/msword', 'application/vnd.ms-powerpoint'],
        });
        
        if (!result.canceled && result.assets[0]) {
          await uploadMedia(result.assets[0].uri, 'document');
        }
      }
    } catch (error) {
      console.error('Error selecting media:', error);
      Alert.alert('Error', 'Failed to select media');
    }
  };

  const uploadMedia = async (uri: string, type: string) => {
    setIsLoading(true);
    try {
      const formData = new FormData();
      formData.append('file', {
        uri,
        type: type === 'image' ? 'image/jpeg' : type === 'video' ? 'video/mp4' : 'application/pdf',
        name: `upload_${Date.now()}.${type === 'image' ? 'jpg' : type === 'video' ? 'mp4' : 'pdf'}`,
      } as any);
      formData.append('assetType', type);
      formData.append('title', `${type} upload`);

      const response = await api.post('/teacher/media/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      const newAsset = response.data.asset;
      setMediaAssets(prev => [...prev, newAsset]);
      setSelectedMedia(prev => [...prev, newAsset]);
      
      Alert.alert('Success', 'Media uploaded successfully');
    } catch (error) {
      console.error('Error uploading media:', error);
      Alert.alert('Error', 'Failed to upload media');
    } finally {
      setIsLoading(false);
    }
  };

  const addQuestion = () => {
    const newQuestion: Question = {
      id: Date.now().toString(),
      questionText: '',
      questionType: 'multiple_choice',
      options: ['', '', '', ''],
      correctAnswer: 0,
      points: 1,
    };
    setQuestions([...questions, newQuestion]);
  };

  const updateQuestion = (id: string, updates: Partial<Question>) => {
    setQuestions(prev =>
      prev.map(q => q.id === id ? { ...q, ...updates } : q)
    );
  };

  const removeQuestion = (id: string) => {
    setQuestions(prev => prev.filter(q => q.id !== id));
  };

  const saveDraft = async () => {
    try {
      const contentPayload = {
        title,
        description,
        contentType,
        ageGroups: selectedAgeGroups,
        difficultyLevel,
        language,
        estimatedDuration: parseInt(estimatedDuration),
        learningObjectives: learningObjectives.filter(obj => obj.trim()),
        tags,
        contentData: {
          ...contentData,
          questions: contentType === 'quiz' ? questions : undefined,
        },
        mediaUrls: selectedMedia.map(m => m.fileUrl),
        isPublished: false,
      };

      const response = await api.post('/teacher/content/save', contentPayload);
      
      if (response.data.success) {
        console.log('Draft saved successfully');
      }
    } catch (error) {
      console.error('Error saving draft:', error);
    }
  };

  const publishContent = async () => {
    if (!title || selectedAgeGroups.length === 0) {
      Alert.alert('Incomplete', 'Please fill in all required fields');
      return;
    }

    Alert.alert(
      'Publish Content',
      'Are you sure you want to publish this content? It will be available to students immediately.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Publish',
          onPress: async () => {
            setIsLoading(true);
            try {
              const contentPayload = {
                title,
                description,
                contentType,
                ageGroups: selectedAgeGroups,
                difficultyLevel,
                language,
                estimatedDuration: parseInt(estimatedDuration),
                learningObjectives: learningObjectives.filter(obj => obj.trim()),
                tags,
                contentData: {
                  ...contentData,
                  questions: contentType === 'quiz' ? questions : undefined,
                },
                mediaUrls: selectedMedia.map(m => m.fileUrl),
                isPublished: true,
              };

              const response = await api.post('/teacher/content/publish', contentPayload);
              
              if (response.data.success) {
                Alert.alert('Success', 'Content published successfully!');
                resetForm();
                loadMyContent();
                setActiveTab('manage');
              }
            } catch (error) {
              console.error('Error publishing content:', error);
              Alert.alert('Error', 'Failed to publish content');
            } finally {
              setIsLoading(false);
            }
          },
        },
      ]
    );
  };

  const resetForm = () => {
    setTitle('');
    setDescription('');
    setSelectedAgeGroups([]);
    setDifficultyLevel('medium');
    setLanguage('en');
    setEstimatedDuration('30');
    setLearningObjectives(['']);
    setTags([]);
    setContentData({});
    setSelectedMedia([]);
    setQuestions([]);
    setSelectedTemplate(null);
  };

  const renderContentCreator = () => (
    <ScrollView style={styles.creatorContainer}>
      {/* Content Type Selector */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Content Type</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View style={styles.typeGrid}>
            {contentTypes.map(type => (
              <TouchableOpacity
                key={type.id}
                style={[
                  styles.typeCard,
                  contentType === type.id && styles.typeCardActive,
                ]}
                onPress={() => setContentType(type.id)}
              >
                <Ionicons
                  name={type.icon as any}
                  size={28}
                  color={contentType === type.id ? '#FFFFFF' : '#6B7280'}
                />
                <Text style={[
                  styles.typeCardText,
                  contentType === type.id && styles.typeCardTextActive,
                ]}>
                  {type.name}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </ScrollView>
      </View>

      {/* Template Selector */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Template (Optional)</Text>
          <TouchableOpacity onPress={loadTemplates}>
            <Ionicons name="refresh" size={20} color="#059669" />
          </TouchableOpacity>
        </View>
        
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {templates
            .filter(t => t.templateType === contentType)
            .map(template => (
              <TouchableOpacity
                key={template.id}
                style={[
                  styles.templateCard,
                  selectedTemplate?.id === template.id && styles.templateCardActive,
                ]}
                onPress={() => handleTemplateSelect(template)}
              >
                <Text style={styles.templateName}>{template.name}</Text>
                <Text style={styles.templateUsage}>Used {template.usageCount} times</Text>
              </TouchableOpacity>
            ))}
        </ScrollView>
      </View>

      {/* Basic Information */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Basic Information</Text>
        
        <TextInput
          style={styles.input}
          placeholder="Title *"
          value={title}
          onChangeText={setTitle}
          maxLength={100}
        />
        
        <TextInput
          style={[styles.input, styles.textArea]}
          placeholder="Description"
          value={description}
          onChangeText={setDescription}
          multiline
          numberOfLines={3}
          maxLength={500}
        />
        
        <View style={styles.row}>
          <View style={styles.halfInput}>
            <Text style={styles.label}>Duration (minutes)</Text>
            <TextInput
              style={styles.input}
              placeholder="30"
              value={estimatedDuration}
              onChangeText={setEstimatedDuration}
              keyboardType="numeric"
            />
          </View>
          
          <View style={styles.halfInput}>
            <Text style={styles.label}>Difficulty</Text>
            <View style={styles.difficultySelector}>
              {['easy', 'medium', 'hard'].map(level => (
                <TouchableOpacity
                  key={level}
                  style={[
                    styles.difficultyOption,
                    difficultyLevel === level && styles.difficultyOptionActive,
                  ]}
                  onPress={() => setDifficultyLevel(level)}
                >
                  <Text style={[
                    styles.difficultyText,
                    difficultyLevel === level && styles.difficultyTextActive,
                  ]}>
                    {level.charAt(0).toUpperCase() + level.slice(1)}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>
      </View>

      {/* Age Groups */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Target Age Groups *</Text>
        <View style={styles.ageGroupGrid}>
          {ageGroups.map(group => (
            <TouchableOpacity
              key={group.id}
              style={[
                styles.ageGroupCard,
                { backgroundColor: group.color },
                selectedAgeGroups.includes(group.id) && styles.ageGroupCardActive,
              ]}
              onPress={() => {
                setSelectedAgeGroups(prev =>
                  prev.includes(group.id)
                    ? prev.filter(g => g !== group.id)
                    : [...prev, group.id]
                );
              }}
            >
              <Text style={styles.ageGroupText}>{group.name}</Text>
              {selectedAgeGroups.includes(group.id) && (
                <Ionicons name="checkmark-circle" size={20} color="#059669" />
              )}
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Learning Objectives */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Learning Objectives</Text>
        {learningObjectives.map((objective, index) => (
          <View key={index} style={styles.objectiveRow}>
            <TextInput
              style={[styles.input, styles.objectiveInput]}
              placeholder={`Objective ${index + 1}`}
              value={objective}
              onChangeText={(text) => {
                const updated = [...learningObjectives];
                updated[index] = text;
                setLearningObjectives(updated);
              }}
            />
            <TouchableOpacity
              onPress={() => {
                if (learningObjectives.length > 1) {
                  setLearningObjectives(prev => prev.filter((_, i) => i !== index));
                }
              }}
            >
              <Ionicons name="close-circle" size={24} color="#EF4444" />
            </TouchableOpacity>
          </View>
        ))}
        
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => setLearningObjectives([...learningObjectives, ''])}
        >
          <Ionicons name="add-circle" size={20} color="#059669" />
          <Text style={styles.addButtonText}>Add Objective</Text>
        </TouchableOpacity>
      </View>

      {/* Media Assets */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Media & Resources</Text>
          <TouchableOpacity onPress={() => setIsMediaModalOpen(true)}>
            <Ionicons name="images" size={20} color="#059669" />
          </TouchableOpacity>
        </View>
        
        <View style={styles.mediaUploadButtons}>
          <TouchableOpacity
            style={styles.uploadButton}
            onPress={() => handleMediaUpload('image')}
          >
            <Ionicons name="image" size={20} color="#059669" />
            <Text style={styles.uploadButtonText}>Add Image</Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={styles.uploadButton}
            onPress={() => handleMediaUpload('video')}
          >
            <Ionicons name="videocam" size={20} color="#059669" />
            <Text style={styles.uploadButtonText}>Add Video</Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={styles.uploadButton}
            onPress={() => handleMediaUpload('document')}
          >
            <Ionicons name="document" size={20} color="#059669" />
            <Text style={styles.uploadButtonText}>Add Document</Text>
          </TouchableOpacity>
        </View>
        
        {selectedMedia.length > 0 && (
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View style={styles.selectedMediaList}>
              {selectedMedia.map(asset => (
                <View key={asset.id} style={styles.selectedMediaItem}>
                  {asset.thumbnailUrl ? (
                    <Image source={{ uri: asset.thumbnailUrl }} style={styles.mediaThumbnail} />
                  ) : (
                    <View style={styles.mediaPlaceholder}>
                      <Ionicons
                        name={
                          asset.assetType === 'video' ? 'videocam' :
                          asset.assetType === 'document' ? 'document' : 'image'
                        }
                        size={24}
                        color="#9CA3AF"
                      />
                    </View>
                  )}
                  <Text style={styles.mediaTitle} numberOfLines={1}>{asset.title}</Text>
                  <TouchableOpacity
                    style={styles.removeMediaButton}
                    onPress={() => setSelectedMedia(prev => prev.filter(m => m.id !== asset.id))}
                  >
                    <Ionicons name="close-circle" size={20} color="#EF4444" />
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          </ScrollView>
        )}
      </View>

      {/* Quiz Questions (if quiz type) */}
      {contentType === 'quiz' && (
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Quiz Questions</Text>
            <TouchableOpacity onPress={() => setIsQuestionBankOpen(true)}>
              <Text style={styles.linkText}>Question Bank</Text>
            </TouchableOpacity>
          </View>
          
          {questions.map((question, index) => (
            <View key={question.id} style={styles.questionCard}>
              <View style={styles.questionHeader}>
                <Text style={styles.questionNumber}>Question {index + 1}</Text>
                <TouchableOpacity onPress={() => removeQuestion(question.id)}>
                  <Ionicons name="trash" size={20} color="#EF4444" />
                </TouchableOpacity>
              </View>
              
              <TextInput
                style={styles.input}
                placeholder="Question text"
                value={question.questionText}
                onChangeText={(text) => updateQuestion(question.id, { questionText: text })}
                multiline
              />
              
              {question.questionType === 'multiple_choice' && (
                <View style={styles.optionsContainer}>
                  {question.options?.map((option, optIndex) => (
                    <View key={optIndex} style={styles.optionRow}>
                      <TouchableOpacity
                        style={[
                          styles.optionRadio,
                          question.correctAnswer === optIndex && styles.optionRadioActive,
                        ]}
                        onPress={() => updateQuestion(question.id, { correctAnswer: optIndex })}
                      >
                        {question.correctAnswer === optIndex && (
                          <View style={styles.optionRadioInner} />
                        )}
                      </TouchableOpacity>
                      <TextInput
                        style={[styles.input, styles.optionInput]}
                        placeholder={`Option ${optIndex + 1}`}
                        value={option}
                        onChangeText={(text) => {
                          const updatedOptions = [...(question.options || [])];
                          updatedOptions[optIndex] = text;
                          updateQuestion(question.id, { options: updatedOptions });
                        }}
                      />
                    </View>
                  ))}
                </View>
              )}
              
              <TextInput
                style={[styles.input, styles.explanationInput]}
                placeholder="Explanation (optional)"
                value={question.explanation}
                onChangeText={(text) => updateQuestion(question.id, { explanation: text })}
                multiline
              />
              
              <View style={styles.questionFooter}>
                <Text style={styles.pointsLabel}>Points:</Text>
                <TextInput
                  style={[styles.input, styles.pointsInput]}
                  value={question.points.toString()}
                  onChangeText={(text) => updateQuestion(question.id, { points: parseInt(text) || 1 })}
                  keyboardType="numeric"
                />
              </View>
            </View>
          ))}
          
          <TouchableOpacity style={styles.addButton} onPress={addQuestion}>
            <Ionicons name="add-circle" size={20} color="#059669" />
            <Text style={styles.addButtonText}>Add Question</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Auto-save Toggle */}
      <View style={styles.section}>
        <View style={styles.autoSaveRow}>
          <Text style={styles.label}>Auto-save enabled</Text>
          <Switch
            value={isAutoSaveEnabled}
            onValueChange={setIsAutoSaveEnabled}
            trackColor={{ false: '#D1D5DB', true: '#059669' }}
            thumbColor="#FFFFFF"
          />
        </View>
      </View>

      {/* Action Buttons */}
      <View style={styles.actionButtons}>
        <TouchableOpacity
          style={[styles.button, styles.draftButton]}
          onPress={saveDraft}
        >
          <Text style={styles.draftButtonText}>Save as Draft</Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[styles.button, styles.publishButton]}
          onPress={publishContent}
          disabled={isLoading}
        >
          {isLoading ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.publishButtonText}>Publish Content</Text>
          )}
        </TouchableOpacity>
      </View>
    </ScrollView>
  );

  const renderContentManager = () => (
    <FlatList
      data={myContent}
      keyExtractor={item => item.id}
      contentContainerStyle={styles.contentList}
      renderItem={({ item }) => (
        <TouchableOpacity style={styles.contentCard}>
          <View style={styles.contentCardHeader}>
            <View style={styles.contentTypeTag}>
              <Text style={styles.contentTypeText}>
                {item.contentType.toUpperCase()}
              </Text>
            </View>
            {item.isPublished ? (
              <View style={styles.publishedTag}>
                <Text style={styles.publishedText}>Published</Text>
              </View>
            ) : (
              <View style={styles.draftTag}>
                <Text style={styles.draftText}>Draft</Text>
              </View>
            )}
          </View>
          
          <Text style={styles.contentTitle}>{item.title}</Text>
          <Text style={styles.contentDescription} numberOfLines={2}>
            {item.description}
          </Text>
          
          <View style={styles.contentStats}>
            <View style={styles.statItem}>
              <Ionicons name="eye" size={16} color="#6B7280" />
              <Text style={styles.statText}>{item.viewCount}</Text>
            </View>
            
            {item.averageRating && (
              <View style={styles.statItem}>
                <Ionicons name="star" size={16} color="#F59E0B" />
                <Text style={styles.statText}>{item.averageRating.toFixed(1)}</Text>
              </View>
            )}
            
            <View style={styles.statItem}>
              <Ionicons name="pricetags" size={16} color="#6B7280" />
              <Text style={styles.statText}>{item.tags.length}</Text>
            </View>
          </View>
          
          <View style={styles.contentActions}>
            <TouchableOpacity style={styles.actionButton}>
              <Ionicons name="create" size={18} color="#059669" />
              <Text style={styles.actionButtonText}>Edit</Text>
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.actionButton}>
              <Ionicons name="analytics" size={18} color="#3B82F6" />
              <Text style={styles.actionButtonText}>Analytics</Text>
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.actionButton}>
              <Ionicons name="share" size={18} color="#8B5CF6" />
              <Text style={styles.actionButtonText}>Share</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      )}
      ListEmptyComponent={
        <View style={styles.emptyState}>
          <Ionicons name="document-text" size={64} color="#D1D5DB" />
          <Text style={styles.emptyStateText}>No content created yet</Text>
          <TouchableOpacity
            style={styles.createFirstButton}
            onPress={() => setActiveTab('create')}
          >
            <Text style={styles.createFirstButtonText}>Create Your First Content</Text>
          </TouchableOpacity>
        </View>
      }
    />
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Content Studio</Text>
        <TouchableOpacity style={styles.helpButton}>
          <Ionicons name="help-circle" size={24} color="#059669" />
        </TouchableOpacity>
      </View>

      {/* Tabs */}
      <View style={styles.tabs}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'create' && styles.tabActive]}
          onPress={() => setActiveTab('create')}
        >
          <Ionicons name="add-circle" size={20} color={activeTab === 'create' ? '#059669' : '#6B7280'} />
          <Text style={[styles.tabText, activeTab === 'create' && styles.tabTextActive]}>
            Create
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[styles.tab, activeTab === 'manage' && styles.tabActive]}
          onPress={() => setActiveTab('manage')}
        >
          <Ionicons name="folder" size={20} color={activeTab === 'manage' ? '#059669' : '#6B7280'} />
          <Text style={[styles.tabText, activeTab === 'manage' && styles.tabTextActive]}>
            Manage
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[styles.tab, activeTab === 'analytics' && styles.tabActive]}
          onPress={() => setActiveTab('analytics')}
        >
          <Ionicons name="bar-chart" size={20} color={activeTab === 'analytics' ? '#059669' : '#6B7280'} />
          <Text style={[styles.tabText, activeTab === 'analytics' && styles.tabTextActive]}>
            Analytics
          </Text>
        </TouchableOpacity>
      </View>

      {/* Content */}
      {activeTab === 'create' && renderContentCreator()}
      {activeTab === 'manage' && renderContentManager()}
      {activeTab === 'analytics' && (
        <View style={styles.comingSoon}>
          <Ionicons name="bar-chart" size={64} color="#D1D5DB" />
          <Text style={styles.comingSoonText}>Analytics Coming Soon</Text>
        </View>
      )}
    </View>
  );
};

const styles = {
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#111827',
  },
  helpButton: {
    padding: 4,
  },
  tabs: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    gap: 6,
  },
  tabActive: {
    borderBottomWidth: 2,
    borderBottomColor: '#059669',
  },
  tabText: {
    fontSize: 14,
    color: '#6B7280',
  },
  tabTextActive: {
    color: '#059669',
    fontWeight: '600',
  },
  creatorContainer: {
    flex: 1,
    padding: 16,
  },
  section: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 12,
  },
  typeGrid: {
    flexDirection: 'row',
    gap: 12,
  },
  typeCard: {
    width: 100,
    height: 80,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#E5E7EB',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 4,
  },
  typeCardActive: {
    backgroundColor: '#059669',
    borderColor: '#059669',
  },
  typeCardText: {
    fontSize: 12,
    color: '#6B7280',
  },
  typeCardTextActive: {
    color: '#FFFFFF',
  },
  templateCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    padding: 12,
    marginRight: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    minWidth: 150,
  },
  templateCardActive: {
    borderColor: '#059669',
    backgroundColor: '#F0FDF4',
  },
  templateName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
  },
  templateUsage: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 4,
  },
  input: {
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    padding: 12,
    fontSize: 14,
    color: '#111827',
    marginBottom: 12,
  },
  textArea: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
  row: {
    flexDirection: 'row',
    gap: 12,
  },
  halfInput: {
    flex: 1,
  },
  label: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 6,
  },
  difficultySelector: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    overflow: 'hidden',
  },
  difficultyOption: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
  },
  difficultyOptionActive: {
    backgroundColor: '#059669',
  },
  difficultyText: {
    fontSize: 14,
    color: '#6B7280',
  },
  difficultyTextActive: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  ageGroupGrid: {
    gap: 12,
  },
  ageGroupCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
  },
  ageGroupCardActive: {
    borderWidth: 2,
    borderColor: '#059669',
  },
  ageGroupText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#111827',
  },
  objectiveRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  objectiveInput: {
    flex: 1,
    marginBottom: 0,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 8,
  },
  addButtonText: {
    fontSize: 14,
    color: '#059669',
    fontWeight: '500',
  },
  mediaUploadButtons: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  uploadButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#059669',
    paddingVertical: 10,
  },
  uploadButtonText: {
    fontSize: 12,
    color: '#059669',
    fontWeight: '500',
  },
  selectedMediaList: {
    flexDirection: 'row',
    gap: 12,
  },
  selectedMediaItem: {
    width: 100,
    alignItems: 'center',
  },
  mediaThumbnail: {
    width: 100,
    height: 100,
    borderRadius: 8,
  },
  mediaPlaceholder: {
    width: 100,
    height: 100,
    borderRadius: 8,
    backgroundColor: '#F3F4F6',
    justifyContent: 'center',
    alignItems: 'center',
  },
  mediaTitle: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 4,
  },
  removeMediaButton: {
    position: 'absolute',
    top: -8,
    right: -8,
  },
  linkText: {
    fontSize: 14,
    color: '#059669',
    fontWeight: '500',
  },
  questionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  questionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  questionNumber: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  optionsContainer: {
    marginVertical: 12,
  },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 8,
  },
  optionRadio: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#D1D5DB',
    justifyContent: 'center',
    alignItems: 'center',
  },
  optionRadioActive: {
    borderColor: '#059669',
  },
  optionRadioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#059669',
  },
  optionInput: {
    flex: 1,
    marginBottom: 0,
  },
  explanationInput: {
    minHeight: 60,
    textAlignVertical: 'top',
  },
  questionFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  pointsLabel: {
    fontSize: 14,
    color: '#6B7280',
  },
  pointsInput: {
    width: 60,
    marginBottom: 0,
  },
  autoSaveRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    padding: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 24,
    marginBottom: 40,
  },
  button: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
  },
  draftButton: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#059669',
  },
  draftButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#059669',
  },
  publishButton: {
    backgroundColor: '#059669',
  },
  publishButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  contentList: {
    padding: 16,
    gap: 16,
  },
  contentCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  contentCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  contentTypeTag: {
    backgroundColor: '#E5E7EB',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  contentTypeText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#6B7280',
  },
  publishedTag: {
    backgroundColor: '#D1FAE5',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  publishedText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#059669',
  },
  draftTag: {
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  draftText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#D97706',
  },
  contentTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 4,
  },
  contentDescription: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 12,
  },
  contentStats: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 12,
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  statText: {
    fontSize: 12,
    color: '#6B7280',
  },
  contentActions: {
    flexDirection: 'row',
    gap: 12,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
    paddingTop: 12,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingVertical: 8,
    borderRadius: 6,
    backgroundColor: '#F3F4F6',
  },
  actionButtonText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#374151',
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyStateText: {
    fontSize: 16,
    color: '#6B7280',
    marginTop: 12,
    marginBottom: 20,
  },
  createFirstButton: {
    backgroundColor: '#059669',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  createFirstButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  comingSoon: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  comingSoonText: {
    fontSize: 18,
    color: '#6B7280',
    marginTop: 16,
  },
};