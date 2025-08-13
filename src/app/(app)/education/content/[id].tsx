import React, { useState, useRef } from 'react';
import { View, ScrollView, Pressable, Dimensions, Alert } from 'react-native';
import { Text, FocusAwareStatusBar } from '@/components/ui';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import type { EducationalContent, Quiz, QuizQuestion } from '@/types';

// Mock data - Replace with actual API call
const MOCK_CONTENT: Record<string, EducationalContent> = {
  '1': {
    id: '1',
    title: 'Understanding the Five Pillars of Islam',
    description: 'A comprehensive guide to the fundamental practices of Islam',
    content: `# The Five Pillars of Islam

## Introduction

The Five Pillars of Islam are the foundation of Muslim life. These are the five basic acts in Islam, considered mandatory by believers and are the foundation of Muslim life.

## 1. Shahada (Faith)

The declaration of faith: "There is no god but Allah, and Muhammad is His messenger." This is the most fundamental expression of Islamic beliefs.

### Importance
- It is the first thing said to a newborn
- It is the last thing said before death
- It represents the complete submission to Allah

## 2. Salah (Prayer)

Muslims pray five times a day, facing Mecca. These prayers are performed at:
- Fajr (dawn)
- Dhuhr (midday)
- Asr (afternoon)
- Maghrib (sunset)
- Isha (night)

### Benefits of Prayer
- Spiritual connection with Allah
- Discipline and structure
- Community building

## 3. Zakat (Charity)

The giving of a fixed portion of one's wealth to charity, generally to the poor and needy.

### Key Points
- Usually 2.5% of savings
- Purifies wealth
- Helps the community

## 4. Sawm (Fasting)

Fasting during the month of Ramadan from dawn to sunset.

### Spiritual Benefits
- Self-discipline
- Empathy for the less fortunate
- Spiritual cleansing

## 5. Hajj (Pilgrimage)

The pilgrimage to Mecca that every Muslim must undertake at least once in their lifetime, if they are able.

### Significance
- Unity of the Muslim community
- Spiritual purification
- Following the example of Prophet Ibrahim

## Conclusion

These five pillars form the framework of a Muslim's faith and practice. They provide a structure for worship and a code of conduct for all aspects of life.`,
    type: 'article',
    category: 'general',
    ageTier: 'all',
    difficulty: 'beginner',
    author: 'Sheikh Ahmad',
    duration: 15,
    tags: ['pillars', 'fundamentals', 'beginner'],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    quiz: {
      id: 'quiz-1',
      questions: [
        {
          id: 'q1',
          question: 'How many pillars of Islam are there?',
          options: ['Three', 'Five', 'Seven', 'Nine'],
          correctAnswer: 1,
          explanation: 'There are five pillars of Islam: Shahada, Salah, Zakat, Sawm, and Hajj.',
        },
        {
          id: 'q2',
          question: 'What is the first pillar of Islam?',
          options: ['Prayer', 'Charity', 'Declaration of Faith', 'Fasting'],
          correctAnswer: 2,
          explanation: 'Shahada, the declaration of faith, is the first and most fundamental pillar.',
        },
        {
          id: 'q3',
          question: 'What percentage of wealth is typically given as Zakat?',
          options: ['1%', '2.5%', '5%', '10%'],
          correctAnswer: 1,
          explanation: 'Zakat is typically 2.5% of one\'s savings.',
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
  
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [showQuiz, setShowQuiz] = useState(false);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<number[]>([]);
  const [quizCompleted, setQuizCompleted] = useState(false);
  const [quizScore, setQuizScore] = useState(0);
  const [readingProgress, setReadingProgress] = useState(0);

  const content = MOCK_CONTENT[id!];

  if (!content) {
    return (
      <View className="flex-1 items-center justify-center bg-white">
        <Text className="text-center text-charcoal-500">Content not found</Text>
      </View>
    );
  }

  const handleBookmark = () => {
    setIsBookmarked(!isBookmarked);
    // TODO: Implement bookmark API call
  };

  const handleShare = () => {
    Alert.alert('Share Content', 'Sharing functionality will be implemented here');
    // TODO: Implement share functionality
  };

  const handleStartQuiz = () => {
    if (content.quiz) {
      setShowQuiz(true);
      setCurrentQuestionIndex(0);
      setSelectedAnswers([]);
      setQuizCompleted(false);
      setQuizScore(0);
    }
  };

  const handleQuizAnswer = (answerIndex: number) => {
    const newAnswers = [...selectedAnswers];
    newAnswers[currentQuestionIndex] = answerIndex;
    setSelectedAnswers(newAnswers);
  };

  const handleNextQuestion = () => {
    if (content.quiz && currentQuestionIndex < content.quiz.questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    } else {
      completeQuiz();
    }
  };

  const completeQuiz = () => {
    if (!content.quiz) return;

    let correctAnswers = 0;
    content.quiz.questions.forEach((question, index) => {
      if (selectedAnswers[index] === question.correctAnswer) {
        correctAnswers++;
      }
    });

    const score = Math.round((correctAnswers / content.quiz.questions.length) * 100);
    setQuizScore(score);
    setQuizCompleted(true);
  };

  const handleScrollProgress = (event: any) => {
    const { contentOffset, contentSize, layoutMeasurement } = event.nativeEvent;
    const progress = (contentOffset.y / (contentSize.height - layoutMeasurement.height)) * 100;
    setReadingProgress(Math.min(100, Math.max(0, progress)));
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

  const renderQuizQuestion = (question: QuizQuestion, index: number) => {
    const isAnswered = selectedAnswers[index] !== undefined;
    const selectedAnswer = selectedAnswers[index];

    return (
      <View key={question.id} className="px-6">
        <View className="mb-6 rounded-xl bg-white p-6 shadow-lg">
          <View className="mb-4 flex-row items-center justify-between">
            <Text className="text-sm font-medium text-primary-600">
              Question {index + 1} of {content.quiz!.questions.length}
            </Text>
            <View className="rounded-full bg-primary-100 px-3 py-1">
              <Text className="text-xs font-medium text-primary-700">
                {content.quiz!.timeLimit} min
              </Text>
            </View>
          </View>

          <Text className="mb-6 text-lg font-semibold text-charcoal-900">
            {question.question}
          </Text>

          <View className="gap-3">
            {question.options.map((option, optionIndex) => (
              <Pressable
                key={optionIndex}
                onPress={() => handleQuizAnswer(optionIndex)}
                className={`rounded-lg border p-4 ${
                  selectedAnswer === optionIndex
                    ? 'border-primary-500 bg-primary-50'
                    : 'border-neutral-200 bg-white'
                }`}
              >
                <View className="flex-row items-center">
                  <View
                    className={`mr-3 h-5 w-5 rounded-full border-2 ${
                      selectedAnswer === optionIndex
                        ? 'border-primary-500 bg-primary-500'
                        : 'border-neutral-300 bg-white'
                    }`}
                  >
                    {selectedAnswer === optionIndex && (
                      <View className="flex-1 items-center justify-center">
                        <View className="h-2 w-2 rounded-full bg-white" />
                      </View>
                    )}
                  </View>
                  <Text
                    className={`text-base ${
                      selectedAnswer === optionIndex
                        ? 'text-primary-700 font-medium'
                        : 'text-charcoal-800'
                    }`}
                  >
                    {option}
                  </Text>
                </View>
              </Pressable>
            ))}
          </View>

          <Pressable
            onPress={handleNextQuestion}
            disabled={!isAnswered}
            className={`mt-6 rounded-lg px-6 py-3 ${
              isAnswered
                ? 'bg-primary-500'
                : 'bg-neutral-300'
            }`}
          >
            <Text
              className={`text-center text-base font-semibold ${
                isAnswered ? 'text-white' : 'text-neutral-500'
              }`}
            >
              {index === content.quiz!.questions.length - 1 ? 'Complete Quiz' : 'Next Question'}
            </Text>
          </Pressable>
        </View>
      </View>
    );
  };

  const renderQuizResults = () => {
    const passed = quizScore >= (content.quiz?.passingScore || 70);

    return (
      <View className="px-6">
        <View className="rounded-xl bg-white p-6 shadow-lg">
          <View className="items-center">
            <View
              className={`mb-4 h-20 w-20 items-center justify-center rounded-full ${
                passed ? 'bg-green-100' : 'bg-red-100'
              }`}
            >
              <Ionicons
                name={passed ? 'checkmark-circle' : 'close-circle'}
                size={40}
                color={passed ? '#059669' : '#DC2626'}
              />
            </View>

            <Text className="mb-2 text-2xl font-bold text-charcoal-900">
              {quizScore}%
            </Text>
            <Text
              className={`mb-4 text-lg font-semibold ${
                passed ? 'text-green-600' : 'text-red-600'
              }`}
            >
              {passed ? 'Quiz Passed!' : 'Quiz Failed'}
            </Text>
            <Text className="mb-6 text-center text-sm text-charcoal-600">
              You scored {quizScore}% on this quiz. 
              {passed 
                ? ' Great job! You can move on to the next lesson.'
                : ` You need ${content.quiz?.passingScore || 70}% to pass. Try again!`
              }
            </Text>

            <View className="gap-3 w-full">
              <Pressable
                onPress={() => setShowQuiz(false)}
                className="rounded-lg bg-primary-500 px-6 py-3"
              >
                <Text className="text-center text-base font-semibold text-white">
                  Back to Lesson
                </Text>
              </Pressable>
              
              {!passed && (
                <Pressable
                  onPress={handleStartQuiz}
                  className="rounded-lg border border-primary-500 px-6 py-3"
                >
                  <Text className="text-center text-base font-semibold text-primary-600">
                    Try Again
                  </Text>
                </Pressable>
              )}
            </View>
          </View>
        </View>
      </View>
    );
  };

  if (showQuiz && content.quiz) {
    return (
      <>
        <FocusAwareStatusBar />
        <View className="flex-1 bg-neutral-50">
          {/* Quiz Header */}
          <View className="bg-primary-500 px-6 pb-6 pt-12">
            <View className="flex-row items-center justify-between">
              <Pressable
                onPress={() => setShowQuiz(false)}
                className="rounded-full bg-white/20 p-2"
              >
                <Ionicons name="close" size={24} color="white" />
              </Pressable>
              <Text className="text-lg font-semibold text-white">
                Quiz: {content.title}
              </Text>
              <View className="w-10" />
            </View>
          </View>

          <ScrollView className="flex-1 pt-6">
            {quizCompleted
              ? renderQuizResults()
              : renderQuizQuestion(
                  content.quiz.questions[currentQuestionIndex],
                  currentQuestionIndex
                )
            }
          </ScrollView>
        </View>
      </>
    );
  }

  return (
    <>
      <FocusAwareStatusBar />
      <View className="flex-1 bg-white">
        {/* Progress Bar */}
        <View className="absolute top-0 left-0 z-10 h-1 bg-primary-500" 
              style={{ width: `${readingProgress}%` }} />
        
        {/* Header */}
        <View className="bg-primary-500 px-6 pb-6 pt-12">
          <View className="flex-row items-center justify-between">
            <Pressable
              onPress={() => router.back()}
              className="rounded-full bg-white/20 p-2"
            >
              <Ionicons name="arrow-back" size={24} color="white" />
            </Pressable>
            <View className="flex-row items-center gap-4">
              <Pressable
                onPress={handleShare}
                className="rounded-full bg-white/20 p-2"
              >
                <Ionicons name="share-outline" size={24} color="white" />
              </Pressable>
              <Pressable
                onPress={handleBookmark}
                className="rounded-full bg-white/20 p-2"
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
        >
          {/* Content Header */}
          <View className="-mt-4 mx-6 mb-6 rounded-xl bg-white p-6 shadow-lg">
            <View className="mb-4 flex-row items-center justify-between">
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

            <Text className="mb-3 text-2xl font-bold text-charcoal-900">
              {content.title}
            </Text>
            <Text className="mb-4 text-base text-charcoal-600">
              {content.description}
            </Text>

            <View className="flex-row items-center justify-between">
              <View className="flex-row items-center">
                <Text className="text-sm text-charcoal-500">
                  By {content.author}
                </Text>
                <View className="mx-2 h-1 w-1 rounded-full bg-charcoal-300" />
                <Text className="text-sm text-charcoal-500">
                  {content.duration} min read
                </Text>
              </View>
              {content.quiz && (
                <Pressable
                  onPress={handleStartQuiz}
                  className="rounded-lg bg-secondary-100 px-3 py-1"
                >
                  <Text className="text-xs font-medium text-secondary-700">
                    Quiz Available
                  </Text>
                </Pressable>
              )}
            </View>
          </View>

          {/* Content Body */}
          <View className="px-6 pb-8">
            <View className="rounded-xl bg-white p-6">
              {content.type === 'video' && content.mediaUrl && (
                <View className="mb-6 h-48 rounded-lg bg-neutral-200 items-center justify-center">
                  <Ionicons name="play-circle" size={64} color="#238548" />
                  <Text className="mt-2 text-sm text-charcoal-600">
                    Video Player (To be implemented)
                  </Text>
                </View>
              )}

              {content.type === 'audio' && content.mediaUrl && (
                <View className="mb-6 rounded-lg bg-neutral-100 p-4">
                  <View className="flex-row items-center justify-center">
                    <Ionicons name="play" size={24} color="#238548" />
                    <Text className="ml-2 text-base font-medium text-charcoal-800">
                      Audio Player (To be implemented)
                    </Text>
                  </View>
                </View>
              )}

              <Text className="text-base leading-7 text-charcoal-800">
                {content.content}
              </Text>
            </View>

            {/* Tags */}
            {content.tags.length > 0 && (
              <View className="mt-6">
                <Text className="mb-3 text-lg font-semibold text-charcoal-900">
                  Tags
                </Text>
                <View className="flex-row flex-wrap gap-2">
                  {content.tags.map((tag) => (
                    <View
                      key={tag}
                      className="rounded-full bg-primary-100 px-3 py-1"
                    >
                      <Text className="text-sm font-medium text-primary-700">
                        #{tag}
                      </Text>
                    </View>
                  ))}
                </View>
              </View>
            )}

            {/* Quiz CTA */}
            {content.quiz && (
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
                  onPress={handleStartQuiz}
                  className="mt-4 rounded-lg bg-secondary-500 px-6 py-3"
                >
                  <Text className="text-center text-base font-semibold text-white">
                    Start Quiz ({content.quiz.questions.length} questions)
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