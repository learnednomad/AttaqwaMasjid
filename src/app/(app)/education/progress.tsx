import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Dimensions, Pressable, ScrollView, View } from 'react-native';

import { FocusAwareStatusBar, Text } from '@/components/ui';
import type { EducationalContent, UserProgress } from '@/types';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

// Mock data - Replace with actual API calls
const MOCK_USER_PROGRESS: UserProgress[] = [
  {
    userId: 'user1',
    contentId: '1',
    progress: 100,
    completed: true,
    quizScore: 85,
    lastAccessed: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    timeSpent: 15,
  },
  {
    userId: 'user1',
    contentId: '2',
    progress: 60,
    completed: false,
    lastAccessed: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    timeSpent: 8,
  },
  {
    userId: 'user1',
    contentId: '3',
    progress: 100,
    completed: true,
    quizScore: 92,
    lastAccessed: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    timeSpent: 12,
  },
];

const MOCK_CONTENT: Record<string, EducationalContent> = {
  '1': {
    id: '1',
    title: 'Understanding the Five Pillars of Islam',
    description: 'A comprehensive guide to the fundamental practices of Islam',
    content: '',
    type: 'article',
    category: 'general',
    ageTier: 'all',
    difficulty: 'beginner',
    author: 'Sheikh Ahmad',
    duration: 15,
    tags: ['pillars', 'fundamentals'],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  '2': {
    id: '2',
    title: 'Proper Wudu (Ablution) Steps',
    description: 'Visual guide to performing wudu correctly',
    content: '',
    type: 'video',
    category: 'fiqh',
    ageTier: 'all',
    difficulty: 'beginner',
    author: 'Imam Yusuf',
    duration: 8,
    tags: ['wudu', 'ablution'],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  '3': {
    id: '3',
    title: 'Stories from the Quran for Kids',
    description: 'Beautiful stories from the Quran told in simple language',
    content: '',
    type: 'article',
    category: 'quran',
    ageTier: 'children',
    difficulty: 'beginner',
    author: 'Sister Aisha',
    duration: 12,
    tags: ['stories', 'quran'],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
};

const ACHIEVEMENTS = [
  {
    id: 'first_lesson',
    title: 'First Steps',
    description: 'Complete your first lesson',
    icon: 'star',
    color: 'bg-yellow-100',
    iconColor: '#F59E0B',
    earned: true,
    dateEarned: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'quiz_master',
    title: 'Quiz Master',
    description: 'Score 90% or higher on 3 quizzes',
    icon: 'trophy',
    color: 'bg-orange-100',
    iconColor: '#EA580C',
    earned: false,
    progress: 1,
    total: 3,
  },
  {
    id: 'consistent_learner',
    title: 'Consistent Learner',
    description: 'Study for 7 days in a row',
    icon: 'calendar',
    color: 'bg-green-100',
    iconColor: '#059669',
    earned: false,
    progress: 3,
    total: 7,
  },
  {
    id: 'category_explorer',
    title: 'Category Explorer',
    description: 'Complete lessons from all 6 categories',
    icon: 'compass',
    color: 'bg-blue-100',
    iconColor: '#3B82F6',
    earned: false,
    progress: 2,
    total: 6,
  },
];

const LEARNING_STREAK = 5;
const TOTAL_HOURS = 35;
const COMPLETED_LESSONS = 8;
const TOTAL_LESSONS = 45;

export default function ProgressScreen() {
  const router = useRouter();
  const [selectedTab, setSelectedTab] = useState<
    'overview' | 'achievements' | 'history'
  >('overview');

  const calculateOverallProgress = () => {
    const totalProgress = MOCK_USER_PROGRESS.reduce(
      (sum, progress) => sum + progress.progress,
      0
    );
    return Math.round(totalProgress / MOCK_USER_PROGRESS.length);
  };

  const getRecentActivity = () => {
    return MOCK_USER_PROGRESS.sort(
      (a, b) =>
        new Date(b.lastAccessed).getTime() - new Date(a.lastAccessed).getTime()
    ).slice(0, 5);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = now.getTime() - date.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    });
  };

  const renderOverview = () => (
    <View className="px-6">
      {/* Stats Cards */}
      <View className="mb-6 flex-row gap-3">
        <View className="flex-1 rounded-xl bg-primary-50 p-4">
          <View className="mb-2 flex-row items-center">
            <Ionicons name="flame" size={20} color="#238548" />
            <Text className="ml-1 text-xs font-medium text-primary-600">
              STREAK
            </Text>
          </View>
          <Text className="text-2xl font-bold text-primary-700">
            {LEARNING_STREAK}
          </Text>
          <Text className="text-xs text-primary-600">days</Text>
        </View>

        <View className="flex-1 rounded-xl bg-secondary-50 p-4">
          <View className="mb-2 flex-row items-center">
            <Ionicons name="time" size={20} color="#D97706" />
            <Text className="ml-1 text-xs font-medium text-secondary-600">
              HOURS
            </Text>
          </View>
          <Text className="text-2xl font-bold text-secondary-700">
            {TOTAL_HOURS}
          </Text>
          <Text className="text-xs text-secondary-600">total</Text>
        </View>

        <View className="flex-1 rounded-xl bg-green-50 p-4">
          <View className="mb-2 flex-row items-center">
            <Ionicons name="checkmark-circle" size={20} color="#059669" />
            <Text className="ml-1 text-xs font-medium text-green-600">
              COMPLETED
            </Text>
          </View>
          <Text className="text-2xl font-bold text-green-700">
            {COMPLETED_LESSONS}
          </Text>
          <Text className="text-xs text-green-600">lessons</Text>
        </View>
      </View>

      {/* Overall Progress */}
      <View className="mb-6 rounded-xl border border-neutral-200 bg-white p-6">
        <Text className="mb-4 text-lg font-semibold text-charcoal-900">
          Overall Progress
        </Text>
        <View className="mb-3 flex-row items-center justify-between">
          <Text className="text-sm text-charcoal-600">
            {COMPLETED_LESSONS} of {TOTAL_LESSONS} lessons completed
          </Text>
          <Text className="text-sm font-medium text-primary-600">
            {Math.round((COMPLETED_LESSONS / TOTAL_LESSONS) * 100)}%
          </Text>
        </View>
        <View className="h-3 rounded-full bg-neutral-200">
          <View
            className="h-3 rounded-full bg-primary-500"
            style={{ width: `${(COMPLETED_LESSONS / TOTAL_LESSONS) * 100}%` }}
          />
        </View>
      </View>

      {/* Categories Progress */}
      <View className="mb-6 rounded-xl border border-neutral-200 bg-white p-6">
        <Text className="mb-4 text-lg font-semibold text-charcoal-900">
          Categories Progress
        </Text>
        <View className="gap-4">
          {[
            { name: 'Quran Studies', completed: 3, total: 8, color: '#238548' },
            {
              name: 'Hadith Sciences',
              completed: 2,
              total: 6,
              color: '#D97706',
            },
            {
              name: 'Islamic Jurisprudence',
              completed: 1,
              total: 5,
              color: '#1E3A8A',
            },
            {
              name: 'General Knowledge',
              completed: 2,
              total: 4,
              color: '#EA580C',
            },
          ].map((category) => (
            <View key={category.name}>
              <View className="mb-2 flex-row items-center justify-between">
                <Text className="text-sm font-medium text-charcoal-800">
                  {category.name}
                </Text>
                <Text className="text-xs text-charcoal-500">
                  {category.completed}/{category.total}
                </Text>
              </View>
              <View className="h-2 rounded-full bg-neutral-200">
                <View
                  className="h-2 rounded-full"
                  style={{
                    width: `${(category.completed / category.total) * 100}%`,
                    backgroundColor: category.color,
                  }}
                />
              </View>
            </View>
          ))}
        </View>
      </View>

      {/* Recent Activity */}
      <View className="mb-6 rounded-xl border border-neutral-200 bg-white p-6">
        <Text className="mb-4 text-lg font-semibold text-charcoal-900">
          Recent Activity
        </Text>
        <View className="gap-3">
          {getRecentActivity().map((progress) => {
            const content = MOCK_CONTENT[progress.contentId];
            if (!content) return null;

            return (
              <Pressable
                key={progress.contentId}
                onPress={() =>
                  router.push(`/education/content/${progress.contentId}`)
                }
                className="rounded-lg bg-neutral-50 p-3"
              >
                <View className="flex-row items-center justify-between">
                  <View className="flex-1">
                    <Text className="text-sm font-medium text-charcoal-900">
                      {content.title}
                    </Text>
                    <View className="mt-1 flex-row items-center">
                      <Text className="text-xs text-charcoal-500">
                        {formatDate(progress.lastAccessed)}
                      </Text>
                      {progress.completed && (
                        <>
                          <View className="mx-2 size-1 rounded-full bg-charcoal-300" />
                          <View className="flex-row items-center">
                            <Ionicons
                              name="checkmark-circle"
                              size={12}
                              color="#059669"
                            />
                            <Text className="ml-1 text-xs text-green-600">
                              Completed
                            </Text>
                          </View>
                        </>
                      )}
                      {progress.quizScore && (
                        <>
                          <View className="mx-2 size-1 rounded-full bg-charcoal-300" />
                          <Text className="text-xs text-primary-600">
                            Quiz: {progress.quizScore}%
                          </Text>
                        </>
                      )}
                    </View>
                  </View>
                  <View className="ml-3">
                    <View className="size-8 items-center justify-center rounded-full bg-primary-100">
                      <Text className="text-xs font-bold text-primary-600">
                        {progress.progress}%
                      </Text>
                    </View>
                  </View>
                </View>
              </Pressable>
            );
          })}
        </View>
      </View>
    </View>
  );

  const renderAchievements = () => (
    <View className="px-6">
      <View className="gap-4">
        {ACHIEVEMENTS.map((achievement) => (
          <View
            key={achievement.id}
            className={`rounded-xl border p-4 ${
              achievement.earned
                ? 'border-primary-200 bg-primary-50'
                : 'border-neutral-200 bg-white'
            }`}
          >
            <View className="flex-row items-center">
              <View className={`rounded-xl p-3 ${achievement.color}`}>
                <Ionicons
                  name={achievement.icon as any}
                  size={24}
                  color={achievement.iconColor}
                />
              </View>
              <View className="ml-4 flex-1">
                <View className="flex-row items-center">
                  <Text className="text-base font-semibold text-charcoal-900">
                    {achievement.title}
                  </Text>
                  {achievement.earned && (
                    <Ionicons
                      name="checkmark-circle"
                      size={20}
                      color="#059669"
                      className="ml-2"
                    />
                  )}
                </View>
                <Text className="mt-1 text-sm text-charcoal-600">
                  {achievement.description}
                </Text>

                {achievement.earned ? (
                  <Text className="mt-2 text-xs text-primary-600">
                    Earned {formatDate(achievement.dateEarned!)}
                  </Text>
                ) : achievement.progress !== undefined && achievement.total ? (
                  <View className="mt-2">
                    <View className="mb-1 flex-row items-center justify-between">
                      <Text className="text-xs text-charcoal-500">
                        Progress: {achievement.progress}/{achievement.total}
                      </Text>
                      <Text className="text-xs text-charcoal-500">
                        {Math.round(
                          (achievement.progress / achievement.total) * 100
                        )}
                        %
                      </Text>
                    </View>
                    <View className="h-2 rounded-full bg-neutral-200">
                      <View
                        className="h-2 rounded-full bg-primary-500"
                        style={{
                          width: `${(achievement.progress / achievement.total) * 100}%`,
                        }}
                      />
                    </View>
                  </View>
                ) : null}
              </View>
            </View>
          </View>
        ))}
      </View>
    </View>
  );

  const renderHistory = () => (
    <View className="px-6">
      <View className="gap-3">
        {MOCK_USER_PROGRESS.sort(
          (a, b) =>
            new Date(b.lastAccessed).getTime() -
            new Date(a.lastAccessed).getTime()
        ).map((progress) => {
          const content = MOCK_CONTENT[progress.contentId];
          if (!content) return null;

          return (
            <Pressable
              key={progress.contentId}
              onPress={() =>
                router.push(`/education/content/${progress.contentId}`)
              }
              className="rounded-xl border border-neutral-200 bg-white p-4"
            >
              <View className="flex-row items-center justify-between">
                <View className="flex-1">
                  <Text className="text-base font-medium text-charcoal-900">
                    {content.title}
                  </Text>
                  <Text className="mt-1 text-sm text-charcoal-600">
                    {content.description}
                  </Text>
                  <View className="mt-2 flex-row items-center">
                    <Text className="text-xs text-charcoal-500">
                      Last accessed: {formatDate(progress.lastAccessed)}
                    </Text>
                    <View className="mx-2 size-1 rounded-full bg-charcoal-300" />
                    <Text className="text-xs text-charcoal-500">
                      {progress.timeSpent} min spent
                    </Text>
                  </View>

                  {/* Progress Bar */}
                  <View className="mt-3">
                    <View className="mb-1 flex-row items-center justify-between">
                      <Text className="text-xs text-charcoal-500">
                        Progress
                      </Text>
                      <Text className="text-xs font-medium text-primary-600">
                        {progress.progress}%
                      </Text>
                    </View>
                    <View className="h-2 rounded-full bg-neutral-200">
                      <View
                        className="h-2 rounded-full bg-primary-500"
                        style={{ width: `${progress.progress}%` }}
                      />
                    </View>
                  </View>
                </View>

                <View className="ml-4 items-center">
                  {progress.completed ? (
                    <View className="mb-2">
                      <Ionicons
                        name="checkmark-circle"
                        size={24}
                        color="#059669"
                      />
                    </View>
                  ) : (
                    <View className="mb-2">
                      <Ionicons
                        name="play-circle-outline"
                        size={24}
                        color="#737373"
                      />
                    </View>
                  )}

                  {progress.quizScore && (
                    <View className="rounded-full bg-secondary-100 px-2 py-1">
                      <Text className="text-xs font-medium text-secondary-700">
                        Quiz: {progress.quizScore}%
                      </Text>
                    </View>
                  )}
                </View>
              </View>
            </Pressable>
          );
        })}
      </View>
    </View>
  );

  return (
    <>
      <FocusAwareStatusBar />
      <View className="flex-1 bg-neutral-50">
        {/* Header */}
        <View className="bg-primary-500 px-6 pb-6 pt-12">
          <View className="flex-row items-center justify-between">
            <Pressable
              onPress={() => router.back()}
              className="rounded-full bg-white/20 p-2"
            >
              <Ionicons name="arrow-back" size={24} color="white" />
            </Pressable>
            <Text className="text-xl font-bold text-white">
              Learning Progress
            </Text>
            <View className="w-10" />
          </View>
          <Text className="mt-2 text-sm text-white/90">
            Track your Islamic education journey
          </Text>
        </View>

        {/* Tab Navigation */}
        <View className="mx-6 -mt-4 mb-6 rounded-xl bg-white p-2 shadow-lg">
          <View className="flex-row">
            {[
              { key: 'overview', label: 'Overview' },
              { key: 'achievements', label: 'Badges' },
              { key: 'history', label: 'History' },
            ].map((tab) => (
              <Pressable
                key={tab.key}
                onPress={() => setSelectedTab(tab.key as any)}
                className={`flex-1 rounded-lg px-4 py-2 ${
                  selectedTab === tab.key ? 'bg-primary-100' : 'bg-transparent'
                }`}
              >
                <Text
                  className={`text-center text-sm font-medium ${
                    selectedTab === tab.key
                      ? 'text-primary-700'
                      : 'text-charcoal-600'
                  }`}
                >
                  {tab.label}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        {/* Tab Content */}
        <ScrollView className="flex-1">
          {selectedTab === 'overview' && renderOverview()}
          {selectedTab === 'achievements' && renderAchievements()}
          {selectedTab === 'history' && renderHistory()}
        </ScrollView>
      </View>
    </>
  );
}
