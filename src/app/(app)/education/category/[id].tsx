import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';

import { FocusAwareStatusBar, Text } from '@/components/ui';
import type { EducationalContent } from '@/types';

// Mock data - Replace with actual API call
const MOCK_CONTENT: EducationalContent[] = [
  {
    id: '1',
    title: 'Understanding the Five Pillars of Islam',
    description: 'A comprehensive guide to the fundamental practices of Islam',
    content: 'Full article content...',
    type: 'article',
    category: 'general',
    ageTier: 'all',
    difficulty: 'beginner',
    author: 'Sheikh Ahmad',
    duration: 15,
    tags: ['pillars', 'fundamentals', 'beginner'],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: '2',
    title: 'Proper Wudu (Ablution) Steps',
    description: 'Visual guide to performing wudu correctly',
    content: 'Video content...',
    type: 'video',
    category: 'fiqh',
    ageTier: 'all',
    difficulty: 'beginner',
    author: 'Imam Yusuf',
    duration: 8,
    mediaUrl: 'https://example.com/wudu-video.mp4',
    tags: ['wudu', 'ablution', 'purification'],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: '3',
    title: 'Stories from the Quran for Kids',
    description: 'Beautiful stories from the Quran told in simple language',
    content: 'Story content...',
    type: 'article',
    category: 'quran',
    ageTier: 'children',
    difficulty: 'beginner',
    author: 'Sister Aisha',
    duration: 12,
    tags: ['stories', 'quran', 'children'],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: '4',
    title: 'Advanced Tajweed Rules',
    description: 'Deep dive into the rules of Quranic recitation',
    content: 'Audio content...',
    type: 'audio',
    category: 'quran',
    ageTier: 'adults',
    difficulty: 'advanced',
    author: 'Qari Muhammad',
    duration: 45,
    mediaUrl: 'https://example.com/tajweed-audio.mp3',
    tags: ['tajweed', 'recitation', 'advanced'],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: '5',
    title: 'Youth and Social Media: Islamic Perspective',
    description: 'How young Muslims can navigate social media responsibly',
    content: 'Article content...',
    type: 'article',
    category: 'general',
    ageTier: 'youth',
    difficulty: 'intermediate',
    author: 'Brother Omar',
    duration: 20,
    tags: ['youth', 'social-media', 'modern-issues'],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

const CATEGORY_INFO = {
  quran: {
    title: 'Quran Studies',
    description: 'Deepen your understanding of the Holy Quran',
    icon: 'book-outline',
    color: 'bg-primary-500',
  },
  hadith: {
    title: 'Hadith Sciences',
    description: 'Learn from the Prophetic traditions',
    icon: 'library-outline',
    color: 'bg-secondary-500',
  },
  fiqh: {
    title: 'Islamic Jurisprudence',
    description: 'Understand Islamic law and rulings',
    icon: 'scale-outline',
    color: 'bg-navy-500',
  },
  seerah: {
    title: 'Prophetic Biography',
    description: 'Life and teachings of Prophet Muhammad ﷺ',
    icon: 'person-outline',
    color: 'bg-green-500',
  },
  aqeedah: {
    title: 'Islamic Creed',
    description: 'Fundamental beliefs and theology',
    icon: 'heart-outline',
    color: 'bg-purple-500',
  },
  general: {
    title: 'General Knowledge',
    description: 'Daily guidance and practical wisdom',
    icon: 'bulb-outline',
    color: 'bg-orange-500',
  },
};

const DIFFICULTY_LEVELS = ['all', 'beginner', 'intermediate', 'advanced'];
const CONTENT_TYPES = ['all', 'article', 'video', 'audio', 'quiz'];

export default function CategoryScreen() {
  const router = useRouter();
  const { id, ageTier } = useLocalSearchParams<{
    id: string;
    ageTier: string;
  }>();

  const [selectedDifficulty, setSelectedDifficulty] = useState('all');
  const [selectedType, setSelectedType] = useState('all');
  const [sortBy, setSortBy] = useState<'recent' | 'duration' | 'difficulty'>(
    'recent'
  );

  const categoryInfo = CATEGORY_INFO[id as keyof typeof CATEGORY_INFO];

  const filteredContent = useMemo(() => {
    let filtered = MOCK_CONTENT.filter((content) => {
      // Filter by category
      if (content.category !== id) return false;

      // Filter by age tier
      if (
        ageTier !== 'all' &&
        content.ageTier !== 'all' &&
        content.ageTier !== ageTier
      )
        return false;

      // Filter by difficulty
      if (
        selectedDifficulty !== 'all' &&
        content.difficulty !== selectedDifficulty
      )
        return false;

      // Filter by type
      if (selectedType !== 'all' && content.type !== selectedType) return false;

      return true;
    });

    // Sort content
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'duration':
          return (a.duration || 0) - (b.duration || 0);
        case 'difficulty':
          const difficultyOrder = { beginner: 1, intermediate: 2, advanced: 3 };
          return difficultyOrder[a.difficulty] - difficultyOrder[b.difficulty];
        case 'recent':
        default:
          return (
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
          );
      }
    });

    return filtered;
  }, [id, ageTier, selectedDifficulty, selectedType, sortBy]);

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'beginner':
        return 'bg-green-100 text-green-700';
      case 'intermediate':
        return 'bg-yellow-100 text-yellow-700';
      case 'advanced':
        return 'bg-red-100 text-red-700';
      default:
        return 'bg-gray-100 text-gray-700';
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'video':
        return 'play-circle-outline';
      case 'audio':
        return 'musical-notes-outline';
      case 'quiz':
        return 'help-circle-outline';
      default:
        return 'document-text-outline';
    }
  };

  const handleContentPress = (contentId: string) => {
    router.push(`/education/content/${contentId}`);
  };

  if (!categoryInfo) {
    return (
      <View className="flex-1 items-center justify-center bg-white">
        <Text className="text-center text-charcoal-500">
          Category not found
        </Text>
      </View>
    );
  }

  return (
    <>
      <FocusAwareStatusBar />
      <ScrollView className="flex-1 bg-white">
        {/* Header */}
        <View className={`px-6 pb-8 pt-6 ${categoryInfo.color}`}>
          <Pressable
            onPress={() => router.back()}
            className="mb-4 self-start rounded-full bg-white/20 p-2"
          >
            <Ionicons name="arrow-back" size={24} color="white" />
          </Pressable>
          <View className="flex-row items-center">
            <Ionicons name={categoryInfo.icon as any} size={32} color="white" />
            <View className="ml-4 flex-1">
              <Text className="text-2xl font-bold text-white">
                {categoryInfo.title}
              </Text>
              <Text className="mt-1 text-sm text-white/90">
                {categoryInfo.description}
              </Text>
            </View>
          </View>
          <Text className="mt-4 text-sm text-white/80">
            {filteredContent.length} lessons available
          </Text>
        </View>

        {/* Filters */}
        <View className="mx-6 -mt-4 mb-6 rounded-xl bg-white p-4 shadow-lg">
          {/* Difficulty Filter */}
          <View className="mb-4">
            <Text className="mb-2 text-sm font-medium text-charcoal-600">
              Difficulty Level
            </Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View className="flex-row gap-2">
                {DIFFICULTY_LEVELS.map((difficulty) => (
                  <Pressable
                    key={difficulty}
                    onPress={() => setSelectedDifficulty(difficulty)}
                    className={`rounded-full px-3 py-1 ${
                      selectedDifficulty === difficulty
                        ? 'bg-primary-100'
                        : 'bg-neutral-100'
                    }`}
                  >
                    <Text
                      className={`text-sm font-medium ${
                        selectedDifficulty === difficulty
                          ? 'text-primary-700'
                          : 'text-charcoal-600'
                      }`}
                    >
                      {difficulty === 'all'
                        ? 'All Levels'
                        : difficulty.charAt(0).toUpperCase() +
                          difficulty.slice(1)}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </ScrollView>
          </View>

          {/* Content Type Filter */}
          <View className="mb-4">
            <Text className="mb-2 text-sm font-medium text-charcoal-600">
              Content Type
            </Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View className="flex-row gap-2">
                {CONTENT_TYPES.map((type) => (
                  <Pressable
                    key={type}
                    onPress={() => setSelectedType(type)}
                    className={`flex-row items-center rounded-full px-3 py-1 ${
                      selectedType === type
                        ? 'bg-primary-100'
                        : 'bg-neutral-100'
                    }`}
                  >
                    {type !== 'all' && (
                      <Ionicons
                        name={getTypeIcon(type)}
                        size={14}
                        color={selectedType === type ? '#238548' : '#737373'}
                      />
                    )}
                    <Text
                      className={`text-sm font-medium ${type !== 'all' ? 'ml-1' : ''} ${
                        selectedType === type
                          ? 'text-primary-700'
                          : 'text-charcoal-600'
                      }`}
                    >
                      {type === 'all'
                        ? 'All Types'
                        : type.charAt(0).toUpperCase() + type.slice(1)}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </ScrollView>
          </View>

          {/* Sort Options */}
          <View>
            <Text className="mb-2 text-sm font-medium text-charcoal-600">
              Sort By
            </Text>
            <View className="flex-row gap-2">
              {[
                { key: 'recent', label: 'Most Recent' },
                { key: 'duration', label: 'Duration' },
                { key: 'difficulty', label: 'Difficulty' },
              ].map((option) => (
                <Pressable
                  key={option.key}
                  onPress={() => setSortBy(option.key as any)}
                  className={`rounded-full px-3 py-1 ${
                    sortBy === option.key ? 'bg-primary-100' : 'bg-neutral-100'
                  }`}
                >
                  <Text
                    className={`text-sm font-medium ${
                      sortBy === option.key
                        ? 'text-primary-700'
                        : 'text-charcoal-600'
                    }`}
                  >
                    {option.label}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>
        </View>

        {/* Content List */}
        <View className="px-6 pb-6">
          {filteredContent.length === 0 ? (
            <View className="py-12 text-center">
              <Ionicons name="book-outline" size={48} color="#D1D5DB" />
              <Text className="mt-4 text-center text-lg font-medium text-charcoal-600">
                No content found
              </Text>
              <Text className="mt-1 text-center text-sm text-charcoal-500">
                Try adjusting your filters to see more content
              </Text>
            </View>
          ) : (
            <View className="gap-4">
              {filteredContent.map((content) => (
                <Pressable
                  key={content.id}
                  onPress={() => handleContentPress(content.id)}
                  className="rounded-xl border border-neutral-200 bg-white p-4"
                >
                  <View className="mb-3 flex-row items-center justify-between">
                    <View className="flex-row items-center">
                      <Ionicons
                        name={getTypeIcon(content.type)}
                        size={20}
                        color="#238548"
                      />
                      <Text className="ml-1 text-xs font-medium text-primary-600">
                        {content.type.toUpperCase()}
                      </Text>
                    </View>
                    <View
                      className={`rounded-full px-2 py-0.5 ${getDifficultyColor(content.difficulty)}`}
                    >
                      <Text className="text-xs font-medium">
                        {content.difficulty}
                      </Text>
                    </View>
                  </View>

                  <Text className="mb-2 text-lg font-semibold text-charcoal-900">
                    {content.title}
                  </Text>
                  <Text className="mb-3 text-sm text-charcoal-600">
                    {content.description}
                  </Text>

                  <View className="flex-row items-center justify-between">
                    <View className="flex-row items-center">
                      <Text className="text-xs text-charcoal-500">
                        By {content.author}
                      </Text>
                      <View className="mx-2 size-1 rounded-full bg-charcoal-300" />
                      <Text className="text-xs text-charcoal-500">
                        {content.duration} min
                      </Text>
                    </View>
                    <Ionicons name="arrow-forward" size={20} color="#737373" />
                  </View>
                </Pressable>
              ))}
            </View>
          )}
        </View>
      </ScrollView>
    </>
  );
}
