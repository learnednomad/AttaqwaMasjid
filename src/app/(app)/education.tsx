import React, { useState } from 'react';
import { View, ScrollView, Pressable } from 'react-native';
import { Text, FocusAwareStatusBar } from '@/components/ui';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

const EDUCATION_CATEGORIES = [
  {
    id: 'quran',
    title: 'Quran Studies',
    description: 'Tafsir, recitation, and memorization',
    icon: 'book-outline',
    color: 'bg-primary-100',
    iconColor: '#238548',
    count: 45,
  },
  {
    id: 'hadith',
    title: 'Hadith Sciences',
    description: 'Prophetic traditions and explanations',
    icon: 'library-outline',
    color: 'bg-secondary-100',
    iconColor: '#D97706',
    count: 32,
  },
  {
    id: 'fiqh',
    title: 'Islamic Jurisprudence',
    description: 'Practical Islamic law and rulings',
    icon: 'scale-outline',
    color: 'bg-navy-100',
    iconColor: '#1E3A8A',
    count: 28,
  },
  {
    id: 'seerah',
    title: 'Prophetic Biography',
    description: 'Life and teachings of Prophet Muhammad ﷺ',
    icon: 'person-outline',
    color: 'bg-green-100',
    iconColor: '#059669',
    count: 22,
  },
  {
    id: 'aqeedah',
    title: 'Islamic Creed',
    description: 'Fundamental beliefs and theology',
    icon: 'heart-outline',
    color: 'bg-purple-100',
    iconColor: '#7C3AED',
    count: 18,
  },
  {
    id: 'general',
    title: 'General Knowledge',
    description: 'Daily reminders and practical guidance',
    icon: 'bulb-outline',
    color: 'bg-orange-100',
    iconColor: '#EA580C',
    count: 56,
  },
];

const AGE_TIERS = [
  { id: 'all', title: 'All Ages', icon: 'people-outline' },
  { id: 'children', title: 'Children (5-12)', icon: 'happy-outline' },
  { id: 'youth', title: 'Youth (13-18)', icon: 'school-outline' },
  { id: 'adults', title: 'Adults (18+)', icon: 'person-circle-outline' },
];

const FEATURED_CONTENT = [
  {
    id: '1',
    title: 'Daily Dua Collection',
    description: 'Essential supplications for daily life',
    type: 'article',
    category: 'general',
    difficulty: 'beginner',
    duration: 10,
    ageTier: 'all',
  },
  {
    id: '2',
    title: 'Understanding Wudu',
    description: 'Step-by-step guide to ablution',
    type: 'video',
    category: 'fiqh',
    difficulty: 'beginner',
    duration: 15,
    ageTier: 'all',
  },
  {
    id: '3',
    title: 'Stories of the Companions',
    description: 'Inspiring stories for young Muslims',
    type: 'article',
    category: 'seerah',
    difficulty: 'beginner',
    duration: 8,
    ageTier: 'children',
  },
];

export default function EducationScreen() {
  const router = useRouter();
  const [selectedAgeTier, setSelectedAgeTier] = useState('all');

  const handleCategoryPress = (categoryId: string) => {
    router.push(`/education/category/${categoryId}?ageTier=${selectedAgeTier}`);
  };

  const handleContentPress = (contentId: string) => {
    router.push(`/education/content/${contentId}`);
  };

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

  return (
    <>
      <FocusAwareStatusBar />
      <ScrollView className="flex-1 bg-white">
        {/* Header */}
        <View className="bg-primary-500 px-6 pb-8 pt-6">
          <Text className="text-lg text-white/90">Islamic Education</Text>
          <Text className="mt-1 text-2xl font-bold text-white">
            Learn & Grow in Faith
          </Text>
          <Text className="mt-2 text-sm text-white/80">
            Access authentic Islamic knowledge at your own pace
          </Text>
        </View>

        {/* Age Tier Selector */}
        <View className="-mt-4 mx-6 mb-6 rounded-xl bg-white p-4 shadow-lg">
          <Text className="mb-3 text-sm font-medium text-charcoal-600">
            Select Age Group
          </Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View className="flex-row gap-2">
              {AGE_TIERS.map((tier) => (
                <Pressable
                  key={tier.id}
                  onPress={() => setSelectedAgeTier(tier.id)}
                  className={`flex-row items-center rounded-full px-4 py-2 ${
                    selectedAgeTier === tier.id
                      ? 'bg-primary-100'
                      : 'bg-neutral-100'
                  }`}
                >
                  <Ionicons
                    name={tier.icon as any}
                    size={16}
                    color={selectedAgeTier === tier.id ? '#238548' : '#737373'}
                  />
                  <Text
                    className={`ml-1 text-sm font-medium ${
                      selectedAgeTier === tier.id
                        ? 'text-primary-700'
                        : 'text-charcoal-600'
                    }`}
                  >
                    {tier.title}
                  </Text>
                </Pressable>
              ))}
            </View>
          </ScrollView>
        </View>

        {/* Featured Content */}
        <View className="px-6 pb-6">
          <Text className="mb-4 text-lg font-semibold text-charcoal-900">
            Featured Lessons
          </Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View className="flex-row gap-4">
              {FEATURED_CONTENT.filter(
                (content) => selectedAgeTier === 'all' || content.ageTier === selectedAgeTier || content.ageTier === 'all'
              ).map((content) => (
                <Pressable
                  key={content.id}
                  onPress={() => handleContentPress(content.id)}
                  className="w-72 rounded-xl bg-neutral-50 p-4"
                >
                  <View className="mb-2 flex-row items-center justify-between">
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
                    <View className={`rounded-full px-2 py-0.5 ${getDifficultyColor(content.difficulty)}`}>
                      <Text className="text-xs font-medium">
                        {content.difficulty}
                      </Text>
                    </View>
                  </View>
                  <Text className="mb-1 text-base font-semibold text-charcoal-900">
                    {content.title}
                  </Text>
                  <Text className="mb-3 text-sm text-charcoal-600">
                    {content.description}
                  </Text>
                  <View className="flex-row items-center justify-between">
                    <Text className="text-xs text-charcoal-500">
                      {content.duration} min read
                    </Text>
                    <Ionicons name="arrow-forward" size={16} color="#737373" />
                  </View>
                </Pressable>
              ))}
            </View>
          </ScrollView>
        </View>

        {/* Learning Categories */}
        <View className="px-6 pb-6">
          <Text className="mb-4 text-lg font-semibold text-charcoal-900">
            Learning Categories
          </Text>
          <View className="gap-3">
            {EDUCATION_CATEGORIES.map((category) => (
              <Pressable
                key={category.id}
                onPress={() => handleCategoryPress(category.id)}
                className="rounded-xl bg-white border border-neutral-200 p-4"
              >
                <View className="flex-row items-center">
                  <View className={`rounded-xl p-3 ${category.color}`}>
                    <Ionicons
                      name={category.icon as any}
                      size={24}
                      color={category.iconColor}
                    />
                  </View>
                  <View className="ml-4 flex-1">
                    <View className="flex-row items-center justify-between">
                      <Text className="text-base font-semibold text-charcoal-900">
                        {category.title}
                      </Text>
                      <View className="flex-row items-center">
                        <Text className="text-sm text-charcoal-500">
                          {category.count} lessons
                        </Text>
                        <Ionicons
                          name="chevron-forward"
                          size={20}
                          color="#737373"
                          className="ml-1"
                        />
                      </View>
                    </View>
                    <Text className="mt-1 text-sm text-charcoal-600">
                      {category.description}
                    </Text>
                  </View>
                </View>
              </Pressable>
            ))}
          </View>
        </View>

        {/* Progress Section */}
        <View className="px-6 pb-8">
          <View className="rounded-xl bg-gradient-to-r from-primary-500 to-primary-600 p-6">
            <View className="flex-row items-center justify-between">
              <View className="flex-1">
                <Text className="text-lg font-bold text-white">
                  Your Learning Journey
                </Text>
                <Text className="mt-1 text-sm text-white/90">
                  Track your progress and achievements
                </Text>
              </View>
              <Pressable
                onPress={() => router.push('/education/progress')}
                className="rounded-lg bg-white px-4 py-2"
              >
                <Text className="text-sm font-semibold text-primary-600">
                  View Progress
                </Text>
              </Pressable>
            </View>
          </View>
        </View>
      </ScrollView>
    </>
  );
}