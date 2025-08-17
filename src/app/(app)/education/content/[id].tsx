import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useCallback, useRef, useState } from 'react';
import {
  Alert,
  Dimensions,
  Pressable,
  RefreshControl,
  ScrollView,
  View,
} from 'react-native';

import { useEducationalContentById } from '@/api/education/use-educational-content';
import { FocusAwareStatusBar, Text } from '@/components/ui';
import type { EducationalContent } from '@/types';

// Mock data fallback
const MOCK_CONTENT: Record<string, EducationalContent> = {
  '1': {
    id: '1',
    title: 'Understanding the Five Pillars of Islam',
    description: 'A comprehensive guide to the fundamental practices of Islam',
    content: `# The Five Pillars of Islam

## Introduction
The Five Pillars of Islam are the foundation of Muslim life. These are the five basic acts in Islam, considered mandatory by believers.

## 1. Shahada (Faith)
The declaration of faith: "There is no god but Allah, and Muhammad is His messenger."

## 2. Salah (Prayer)
The five daily prayers performed at prescribed times.

## 3. Zakat (Charity)
The obligatory giving of a portion of one's wealth to those in need.

## 4. Sawm (Fasting)
Fasting during the month of Ramadan from dawn to sunset.

## 5. Hajj (Pilgrimage)
The pilgrimage to Mecca that every Muslim should perform at least once if able.`,
    type: 'article',
    category: 'aqeedah',
    difficulty: 'beginner',
    duration: 15,
    ageTier: 'youth',
    author: 'Imam Abdullah',
    tags: ['pillars', 'fundamentals', 'faith'],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    quiz: {
      id: 'quiz-1',
      questions: [
        {
          id: 'q1',
          question: 'What is the first pillar of Islam?',
          options: [
            'Shahada (Declaration of Faith)',
            'Salah (Prayer)',
            'Zakat (Charity)',
            'Hajj (Pilgrimage)',
          ],
          correctAnswer: 0,
          explanation:
            'The Shahada is the declaration of faith and the first pillar of Islam.',
        },
        {
          id: 'q2',
          question: 'How many daily prayers are required in Islam?',
          options: ['Three', 'Four', 'Five', 'Six'],
          correctAnswer: 2,
          explanation:
            'Muslims perform five daily prayers: Fajr, Dhuhr, Asr, Maghrib, and Isha.',
        },
        {
          id: 'q3',
          question: 'Where do Muslims make pilgrimage to?',
          options: ['Jerusalem', 'Medina', 'Mecca', 'Cairo'],
          correctAnswer: 2,
          explanation:
            'Muslims make pilgrimage (Hajj) to Mecca, the holy city in Saudi Arabia.',
        },
      ],
      passingScore: 70,
      timeLimit: 10,
    },
  },
};

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function ContentScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const scrollViewRef = useRef<ScrollView>(null);

  // All useState hooks
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [_showQuiz, _setShowQuiz] = useState(false);
  const [_currentQuestionIndex, _setCurrentQuestionIndex] = useState(0);
  const [_selectedAnswers, _setSelectedAnswers] = useState<number[]>([]);
  const [_quizCompleted, _setQuizCompleted] = useState(false);
  const [_quizScore, _setQuizScore] = useState(0);
  const [readingProgress, setReadingProgress] = useState(0);
  const [refreshing, setRefreshing] = useState(false);

  // API hook - always called
  const {
    data: content,
    isLoading,
    error,
    refetch,
  } = useEducationalContentById({ variables: { id: id! } });

  // All useCallback hooks
  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await refetch();
    } catch (err) {
      console.error('Refresh failed:', err);
    } finally {
      setRefreshing(false);
    }
  }, [refetch]);

  // Use real content if available, fallback to mock content
  const finalContent = content || MOCK_CONTENT[id!];

  // Event handlers
  const handleBookmark = () => {
    setIsBookmarked(!isBookmarked);
  };

  const handleShare = () => {
    Alert.alert(
      'Share Content',
      'Sharing functionality will be implemented here'
    );
  };

  const _handleStartQuiz = () => {
    if (finalContent?.quiz) {
      _setShowQuiz(true);
      _setCurrentQuestionIndex(0);
      _setSelectedAnswers([]);
      _setQuizCompleted(false);
      _setQuizScore(0);
    }
  };

  const _handleQuizAnswer = (_answerIndex: number) => {
    const newAnswers = [..._selectedAnswers];
    newAnswers[_currentQuestionIndex] = _answerIndex;
    _setSelectedAnswers(newAnswers);
  };

  const _handleNextQuestion = () => {
    if (
      finalContent?.quiz &&
      _currentQuestionIndex < finalContent.quiz.questions.length - 1
    ) {
      _setCurrentQuestionIndex(_currentQuestionIndex + 1);
    } else {
      _completeQuiz();
    }
  };

  const _completeQuiz = () => {
    if (!finalContent?.quiz) return;

    let correctAnswers = 0;
    finalContent.quiz.questions.forEach((question, index) => {
      if (_selectedAnswers[index] === question.correctAnswer) {
        correctAnswers++;
      }
    });

    const score = Math.round(
      (correctAnswers / finalContent.quiz.questions.length) * 100
    );
    _setQuizScore(score);
    _setQuizCompleted(true);
  };

  const handleScrollProgress = (event: any) => {
    const { contentOffset, contentSize, layoutMeasurement } = event.nativeEvent;
    const progress =
      (contentOffset.y / (contentSize.height - layoutMeasurement.height)) * 100;
    setReadingProgress(Math.min(100, Math.max(0, progress)));
  };

  const _getDifficultyColor = (_difficulty: string) => {
    switch (_difficulty) {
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

  const _getTypeIcon = (_type: string) => {
    switch (_type) {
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

  // Conditional rendering at the end after all hooks
  if (isLoading) {
    return (
      <View className="flex-1 items-center justify-center bg-white">
        <Text className="text-islamic-green-600 text-center">
          Loading Islamic content...
        </Text>
      </View>
    );
  }

  if (!finalContent) {
    return (
      <View className="flex-1 items-center justify-center bg-white">
        <View className="items-center p-6">
          <Ionicons name="document-outline" size={48} color="#9CA3AF" />
          <Text className="mt-4 text-center text-lg font-medium text-charcoal-500">
            Content not found
          </Text>
          <Text className="mt-2 text-center text-xs text-charcoal-400">
            {error
              ? 'Check your internet connection and try again'
              : 'This content may have been moved or deleted'}
          </Text>
          <Pressable
            onPress={() => router.back()}
            className="mt-4 rounded-lg bg-primary-500 px-6 py-3"
            accessibilityRole="button"
            accessibilityLabel="Go back"
          >
            <Text className="font-medium text-white">Go Back</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  // Main content view
  return (
    <>
      <FocusAwareStatusBar />
      <View className="flex-1 bg-neutral-50">
        {/* Progress bar */}
        <View className="absolute inset-x-0 top-0 z-10 h-1 bg-neutral-200">
          <View
            className="h-1 bg-primary-500 transition-all duration-300"
            style={{ width: `${readingProgress}%` }}
          />
        </View>

        {/* Header */}
        <View className="bg-primary-500 px-6 pb-6 pt-12">
          <View className="flex-row items-center justify-between">
            <Pressable
              onPress={() => router.back()}
              className="rounded-full bg-white/20 p-2"
              accessibilityRole="button"
              accessibilityLabel="Go back"
            >
              <Ionicons name="arrow-back" size={24} color="white" />
            </Pressable>
            <View className="flex-row items-center gap-4">
              <Pressable
                onPress={handleShare}
                className="rounded-full bg-white/20 p-2"
                accessibilityRole="button"
                accessibilityLabel="Share lesson"
              >
                <Ionicons name="share-outline" size={24} color="white" />
              </Pressable>
              <Pressable
                onPress={handleBookmark}
                className="rounded-full bg-white/20 p-2"
                accessibilityRole="button"
                accessibilityLabel={
                  isBookmarked ? 'Remove bookmark' : 'Add bookmark'
                }
              >
                <Ionicons
                  name={isBookmarked ? 'bookmark' : 'bookmark-outline'}
                  size={24}
                  color="white"
                />
              </Pressable>
            </View>
          </View>
        </View>

        <ScrollView
          ref={scrollViewRef}
          className="flex-1"
          onScroll={handleScrollProgress}
          scrollEventThrottle={16}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={['#238548']}
              tintColor="#238548"
            />
          }
        >
          {/* Content Header */}
          <View className="mx-6 -mt-4 mb-6 rounded-xl bg-white p-6 shadow-lg">
            <Text className="mb-3 text-2xl font-bold text-charcoal-900">
              {finalContent.title}
            </Text>
            <Text className="mb-4 text-base text-charcoal-600">
              {finalContent.description}
            </Text>

            <View className="flex-row items-center justify-between">
              <Text className="text-sm text-charcoal-500">
                By {finalContent.author || 'Education Admin'}
              </Text>
              <Text className="text-sm text-charcoal-500">
                {finalContent.duration} min
                read
              </Text>
            </View>
          </View>

          {/* Content Body */}
          <View className="px-6 pb-8">
            <View className="rounded-xl bg-white p-6">
              <Text className="text-base leading-7 text-charcoal-800">
                {finalContent.content}
              </Text>
            </View>

            {/* Quiz CTA */}
            {finalContent.quiz && (
              <View className="mt-8 rounded-xl bg-secondary-50 p-6">
                <View className="flex-row items-center">
                  <Ionicons name="help-circle" size={32} color="#D97706" />
                  <View className="ml-4 flex-1">
                    <Text className="text-lg font-semibold text-charcoal-900">
                      Test Your Knowledge
                    </Text>
                    <Text className="mt-1 text-sm text-charcoal-600">
                      Take a quiz to reinforce what you've learned
                    </Text>
                  </View>
                </View>
                <Pressable
                  onPress={_handleStartQuiz}
                  className="mt-4 rounded-lg bg-secondary-500 px-6 py-3"
                  accessibilityRole="button"
                >
                  <Text className="text-center text-base font-semibold text-white">
                    Start Quiz ({finalContent.quiz.questions.length} questions)
                  </Text>
                </Pressable>
              </View>
            )}
          </View>
        </ScrollView>
      </View>
    </>
  );
}
