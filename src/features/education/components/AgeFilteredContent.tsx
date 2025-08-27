import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Image,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useEducation } from '../../../api/education';
import { useAuth } from '../../../lib/auth';
import { useTheme } from '../../../lib/use-theme-config';

// Content type configuration for American Muslim students
const CONTENT_TYPES = {
  LESSON: { icon: '📖', color: '#4CAF50', label: 'Lesson' },
  QUIZ: { icon: '✏️', color: '#2196F3', label: 'Quiz' },
  VIDEO: { icon: '🎥', color: '#FF5722', label: 'Video' },
  AUDIO: { icon: '🎧', color: '#9C27B0', label: 'Audio' },
  READING: { icon: '📚', color: '#FF9800', label: 'Reading' },
  INTERACTIVE: { icon: '🎮', color: '#00BCD4', label: 'Interactive' },
};

// Subject emoji mapping
const SUBJECT_EMOJIS = {
  QURAN: '📖',
  HADITH: '💬',
  FIQH: '⚖️',
  AQIDAH: '🕌',
  SEERAH: '👤',
  ISLAMIC_HISTORY: '📜',
  ARABIC_LANGUAGE: '🔤',
  DUA_DHIKR: '🤲',
  ISLAMIC_ETIQUETTE: '🌟',
  WORSHIP: '🕋',
};

interface ContentItem {
  id: string;
  title: string;
  description: string;
  contentType: keyof typeof CONTENT_TYPES;
  subject: keyof typeof SUBJECT_EMOJIS;
  ageTier: string;
  difficultyLevel: string;
  estimatedDuration: number;
  thumbnailUrl?: string;
  progress: number;
  status: 'NOT_STARTED' | 'IN_PROGRESS' | 'COMPLETED';
  isAgeAppropriate: boolean;
  hasParentalGuidance: boolean;
  languageOptions: {
    hasEnglish: boolean;
    hasArabic: boolean;
    hasTransliteration: boolean;
  };
  rating?: number;
  viewCount: number;
}

interface AgeFilteredContentProps {
  ageTier?: string;
  subject?: string;
  contentType?: string;
  onContentSelect: (content: ContentItem) => void;
}

export const AgeFilteredContent: React.FC<AgeFilteredContentProps> = ({
  ageTier,
  subject,
  contentType,
  onContentSelect,
}) => {
  const { user } = useAuth();
  const { theme } = useTheme();
  const { getAgeAppropriateContent } = useEducation();
  
  const [content, setContent] = useState<ContentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedFilter, setSelectedFilter] = useState<string>('all');
  const [userProfile, setUserProfile] = useState<any>(null);
  
  const isDark = theme === 'dark';

  const loadContent = useCallback(async (isRefreshing = false) => {
    try {
      if (!isRefreshing) setLoading(true);
      
      const response = await getAgeAppropriateContent({
        ageTier,
        subject,
        contentType,
        language: user?.preferredLanguage || 'en',
      });
      
      setContent(response.content);
      setUserProfile(response.userProfile);
    } catch (error) {
      console.error('Failed to load content:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [ageTier, subject, contentType]);

  useEffect(() => {
    loadContent();
  }, [loadContent]);

  const onRefresh = () => {
    setRefreshing(true);
    loadContent(true);
  };

  const getDifficultyColor = (level: string): string => {
    switch (level) {
      case 'BEGINNER': return '#4CAF50';
      case 'INTERMEDIATE': return '#FFC107';
      case 'ADVANCED': return '#FF5722';
      case 'SCHOLAR': return '#9C27B0';
      default: return '#666';
    }
  };

  const formatDuration = (minutes: number): string => {
    if (minutes < 60) return `${minutes} min`;
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
  };

  const renderContentCard = ({ item }: { item: ContentItem }) => {
    const typeConfig = CONTENT_TYPES[item.contentType];
    const subjectEmoji = SUBJECT_EMOJIS[item.subject];
    
    return (
      <TouchableOpacity
        style={[styles.contentCard, isDark && styles.darkCard]}
        onPress={() => onContentSelect(item)}
        activeOpacity={0.8}
      >
        {item.thumbnailUrl ? (
          <Image source={{ uri: item.thumbnailUrl }} style={styles.thumbnail} />
        ) : (
          <View style={[styles.thumbnailPlaceholder, { backgroundColor: typeConfig.color + '20' }]}>
            <Text style={styles.thumbnailIcon}>{typeConfig.icon}</Text>
          </View>
        )}
        
        <View style={styles.contentBody}>
          <View style={styles.contentHeader}>
            <View style={styles.badges}>
              <View style={[styles.typeBadge, { backgroundColor: typeConfig.color + '20' }]}>
                <Text style={[styles.typeBadgeText, { color: typeConfig.color }]}>
                  {typeConfig.label}
                </Text>
              </View>
              
              <View style={styles.subjectBadge}>
                <Text style={styles.subjectEmoji}>{subjectEmoji}</Text>
              </View>
              
              {item.hasParentalGuidance && (
                <View style={styles.parentalBadge}>
                  <Ionicons name="shield-checkmark" size={12} color="#FF9800" />
                </View>
              )}
            </View>
            
            <View style={styles.languageIcons}>
              {item.languageOptions.hasEnglish && (
                <Text style={styles.langIcon}>🇺🇸</Text>
              )}
              {item.languageOptions.hasArabic && (
                <Text style={styles.langIcon}>🇸🇦</Text>
              )}
            </View>
          </View>
          
          <Text style={[styles.contentTitle, isDark && styles.darkText]} numberOfLines={2}>
            {item.title}
          </Text>
          
          <Text style={[styles.contentDescription, isDark && styles.darkSubtext]} numberOfLines={2}>
            {item.description}
          </Text>
          
          <View style={styles.contentMeta}>
            <View style={styles.metaLeft}>
              <View style={styles.difficultyTag}>
                <View style={[styles.difficultyDot, { backgroundColor: getDifficultyColor(item.difficultyLevel) }]} />
                <Text style={[styles.difficultyText, isDark && styles.darkSubtext]}>
                  {item.difficultyLevel.charAt(0) + item.difficultyLevel.slice(1).toLowerCase()}
                </Text>
              </View>
              
              <Text style={[styles.duration, isDark && styles.darkSubtext]}>
                {formatDuration(item.estimatedDuration)}
              </Text>
            </View>
            
            <View style={styles.metaRight}>
              {item.rating && (
                <View style={styles.rating}>
                  <Ionicons name="star" size={12} color="#FFC107" />
                  <Text style={[styles.ratingText, isDark && styles.darkSubtext]}>
                    {item.rating.toFixed(1)}
                  </Text>
                </View>
              )}
              
              <Text style={[styles.viewCount, isDark && styles.darkSubtext]}>
                {item.viewCount} views
              </Text>
            </View>
          </View>
          
          {item.progress > 0 && (
            <View style={styles.progressContainer}>
              <View style={styles.progressBar}>
                <LinearGradient
                  colors={item.status === 'COMPLETED' ? ['#4CAF50', '#45a049'] : ['#2196F3', '#1976D2']}
                  style={[styles.progressFill, { width: `${item.progress}%` }]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                />
              </View>
              <Text style={[styles.progressText, isDark && styles.darkSubtext]}>
                {item.status === 'COMPLETED' ? '✓ Completed' : `${item.progress}%`}
              </Text>
            </View>
          )}
        </View>
      </TouchableOpacity>
    );
  };

  const renderFilterChips = () => (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={styles.filterContainer}
      contentContainerStyle={styles.filterContent}
    >
      {['all', 'in_progress', 'new', 'popular', 'quick'].map((filter) => (
        <TouchableOpacity
          key={filter}
          style={[
            styles.filterChip,
            selectedFilter === filter && styles.selectedFilterChip,
          ]}
          onPress={() => setSelectedFilter(filter)}
        >
          <Text
            style={[
              styles.filterText,
              selectedFilter === filter && styles.selectedFilterText,
            ]}
          >
            {filter.charAt(0).toUpperCase() + filter.slice(1).replace('_', ' ')}
          </Text>
        </TouchableOpacity>
      ))}
    </ScrollView>
  );

  const getFilteredContent = () => {
    switch (selectedFilter) {
      case 'in_progress':
        return content.filter(c => c.status === 'IN_PROGRESS');
      case 'new':
        return content.filter(c => c.status === 'NOT_STARTED');
      case 'popular':
        return [...content].sort((a, b) => b.viewCount - a.viewCount).slice(0, 10);
      case 'quick':
        return content.filter(c => c.estimatedDuration <= 15);
      default:
        return content;
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#4CAF50" />
        <Text style={[styles.loadingText, isDark && styles.darkText]}>
          Finding age-appropriate content...
        </Text>
      </View>
    );
  }

  const filteredContent = getFilteredContent();

  return (
    <View style={[styles.container, isDark && styles.darkContainer]}>
      {userProfile && (
        <View style={styles.profileBar}>
          <Text style={[styles.profileText, isDark && styles.darkText]}>
            Content for: {userProfile.ageTier.replace('_', ' ').toLowerCase()}
            {userProfile.gradeLevel && ` (${userProfile.gradeLevel})`}
          </Text>
          {userProfile.age && (
            <Text style={[styles.ageText, isDark && styles.darkSubtext]}>
              Age {userProfile.age}
            </Text>
          )}
        </View>
      )}
      
      {renderFilterChips()}
      
      <FlatList
        data={filteredContent}
        renderItem={renderContentCard}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyIcon}>📚</Text>
            <Text style={[styles.emptyTitle, isDark && styles.darkText]}>
              No content available
            </Text>
            <Text style={[styles.emptyText, isDark && styles.darkSubtext]}>
              Check back later for new Islamic learning content
            </Text>
          </View>
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  profileBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 10,
    backgroundColor: '#4CAF50',
  },
  profileText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#fff',
    textTransform: 'capitalize',
  },
  ageText: {
    fontSize: 12,
    color: '#fff',
    opacity: 0.9,
  },
  filterContainer: {
    maxHeight: 50,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  filterContent: {
    paddingHorizontal: 15,
    paddingVertical: 10,
  },
  filterChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#f0f0f0',
    marginRight: 10,
  },
  selectedFilterChip: {
    backgroundColor: '#4CAF50',
  },
  filterText: {
    fontSize: 13,
    color: '#666',
    fontWeight: '500',
  },
  selectedFilterText: {
    color: '#fff',
  },
  listContent: {
    padding: 15,
  },
  contentCard: {
    backgroundColor: '#fff',
    borderRadius: 15,
    marginBottom: 15,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    overflow: 'hidden',
  },
  thumbnail: {
    width: '100%',
    height: 150,
    resizeMode: 'cover',
  },
  thumbnailPlaceholder: {
    width: '100%',
    height: 150,
    alignItems: 'center',
    justifyContent: 'center',
  },
  thumbnailIcon: {
    fontSize: 50,
  },
  contentBody: {
    padding: 15,
  },
  contentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  badges: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  typeBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    marginRight: 8,
  },
  typeBadgeText: {
    fontSize: 11,
    fontWeight: '600',
  },
  subjectBadge: {
    marginRight: 8,
  },
  subjectEmoji: {
    fontSize: 16,
  },
  parentalBadge: {
    padding: 4,
  },
  languageIcons: {
    flexDirection: 'row',
  },
  langIcon: {
    fontSize: 16,
    marginLeft: 4,
  },
  contentTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1a1a1a',
    marginBottom: 5,
  },
  contentDescription: {
    fontSize: 13,
    color: '#666',
    lineHeight: 18,
    marginBottom: 10,
  },
  contentMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  metaLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  difficultyTag: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 12,
  },
  difficultyDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 4,
  },
  difficultyText: {
    fontSize: 11,
    color: '#666',
  },
  duration: {
    fontSize: 11,
    color: '#666',
  },
  metaRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  rating: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 10,
  },
  ratingText: {
    fontSize: 11,
    color: '#666',
    marginLeft: 2,
  },
  viewCount: {
    fontSize: 11,
    color: '#666',
  },
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
  },
  progressBar: {
    flex: 1,
    height: 6,
    backgroundColor: '#e0e0e0',
    borderRadius: 3,
    marginRight: 10,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 3,
  },
  progressText: {
    fontSize: 11,
    color: '#666',
    minWidth: 60,
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  loadingText: {
    marginTop: 10,
    fontSize: 14,
    color: '#666',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
  },
  emptyIcon: {
    fontSize: 60,
    marginBottom: 15,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1a1a1a',
    marginBottom: 5,
  },
  emptyText: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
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