import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Animated,
  Dimensions,
  Modal,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import LottieView from 'lottie-react-native';
import { Audio } from 'expo-av';
import { useTheme } from '../../lib/use-theme-config';
import { useAuth } from '../../lib/auth';

const { width, height } = Dimensions.get('window');

interface Question {
  id: string;
  type: 'multiple_choice' | 'true_false' | 'fill_blank' | 'audio_recognition';
  question: string;
  questionArabic?: string;
  options?: string[];
  correctAnswer: string | number;
  explanation: string;
  reference?: string;
  points: number;
  timeLimit?: number;
  imageUrl?: string;
  audioUrl?: string;
}

interface QuizSession {
  id: string;
  title: string;
  subject: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  questions: Question[];
  totalPoints: number;
  passingScore: number;
  timeLimit?: number;
  rewards: {
    badge?: string;
    points: number;
    certificate?: boolean;
  };
}

interface LeaderboardEntry {
  rank: number;
  userId: string;
  userName: string;
  score: number;
  time: number;
  avatar?: string;
}

export const InteractiveQuizSystem: React.FC = () => {
  const { theme } = useTheme();
  const { user } = useAuth();
  const isDark = theme === 'dark';
  
  // State
  const [currentQuiz, setCurrentQuiz] = useState<QuizSession | null>(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | number | null>(null);
  const [score, setScore] = useState(0);
  const [timeRemaining, setTimeRemaining] = useState(0);
  const [quizStarted, setQuizStarted] = useState(false);
  const [quizCompleted, setQuizCompleted] = useState(false);
  const [showExplanation, setShowExplanation] = useState(false);
  const [userAnswers, setUserAnswers] = useState<(string | number)[]>([]);
  const [streak, setStreak] = useState(0);
  const [multiplier, setMultiplier] = useState(1);
  const [achievements, setAchievements] = useState<string[]>([]);
  const [showLeaderboard, setShowLeaderboard] = useState(false);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  
  // Animations
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const progressAnim = useRef(new Animated.Value(0)).current;
  const shakeAnim = useRef(new Animated.Value(0)).current;
  
  // Sound effects
  const soundRef = useRef<Audio.Sound | null>(null);
  
  // Timer
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  
  // Sample quiz data
  const sampleQuiz: QuizSession = {
    id: '1',
    title: 'Islamic Basics Quiz',
    subject: 'General Knowledge',
    difficulty: 'beginner',
    questions: [
      {
        id: '1',
        type: 'multiple_choice',
        question: 'How many pillars of Islam are there?',
        questionArabic: 'كم عدد أركان الإسلام؟',
        options: ['3', '4', '5', '6'],
        correctAnswer: 2,
        explanation: 'There are 5 pillars of Islam: Shahada, Salah, Zakat, Sawm, and Hajj.',
        reference: 'Hadith: Bukhari and Muslim',
        points: 10,
      },
      {
        id: '2',
        type: 'true_false',
        question: 'Prophet Muhammad (PBUH) was born in Mecca.',
        correctAnswer: 'true',
        explanation: 'Prophet Muhammad (PBUH) was born in Mecca in the year 570 CE.',
        points: 10,
      },
      {
        id: '3',
        type: 'fill_blank',
        question: 'The first word revealed in the Quran was _____.',
        correctAnswer: 'Iqra',
        explanation: 'The first word revealed was "Iqra" which means "Read" or "Recite".',
        reference: 'Surah Al-Alaq (96:1)',
        points: 15,
      },
    ],
    totalPoints: 35,
    passingScore: 21,
    timeLimit: 300, // 5 minutes
    rewards: {
      badge: 'Islamic Scholar',
      points: 100,
      certificate: true,
    },
  };
  
  useEffect(() => {
    loadQuiz();
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
      cleanupSound();
    };
  }, []);
  
  useEffect(() => {
    if (quizStarted && timeRemaining > 0) {
      timerRef.current = setInterval(() => {
        setTimeRemaining(prev => {
          if (prev <= 1) {
            handleTimeUp();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else if (timerRef.current) {
      clearInterval(timerRef.current);
    }
    
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [quizStarted, timeRemaining]);
  
  const loadQuiz = () => {
    // In production, fetch from API
    setCurrentQuiz(sampleQuiz);
    setTimeRemaining(sampleQuiz.timeLimit || 0);
  };
  
  const startQuiz = () => {
    setQuizStarted(true);
    setCurrentQuestionIndex(0);
    setScore(0);
    setUserAnswers([]);
    setStreak(0);
    setMultiplier(1);
    playSound('start');
    animateIn();
  };
  
  const animateIn = () => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 8,
        tension: 40,
        useNativeDriver: true,
      }),
    ]).start();
  };
  
  const playSound = async (type: 'start' | 'correct' | 'wrong' | 'complete' | 'achievement') => {
    try {
      if (soundRef.current) {
        await soundRef.current.unloadAsync();
      }
      
      // In production, load actual sound files
      const soundMap = {
        start: require('../../assets/sounds/quiz-start.mp3'),
        correct: require('../../assets/sounds/correct.mp3'),
        wrong: require('../../assets/sounds/wrong.mp3'),
        complete: require('../../assets/sounds/complete.mp3'),
        achievement: require('../../assets/sounds/achievement.mp3'),
      };
      
      const { sound } = await Audio.Sound.createAsync(soundMap[type]);
      soundRef.current = sound;
      await sound.playAsync();
    } catch (error) {
      console.log('Error playing sound:', error);
    }
  };
  
  const cleanupSound = async () => {
    if (soundRef.current) {
      await soundRef.current.unloadAsync();
      soundRef.current = null;
    }
  };
  
  const handleAnswer = (answer: string | number) => {
    setSelectedAnswer(answer);
  };
  
  const submitAnswer = () => {
    if (!currentQuiz || selectedAnswer === null) return;
    
    const currentQuestion = currentQuiz.questions[currentQuestionIndex];
    const isCorrect = selectedAnswer === currentQuestion.correctAnswer || 
                     (currentQuestion.type === 'fill_blank' && 
                      selectedAnswer.toString().toLowerCase() === currentQuestion.correctAnswer.toString().toLowerCase());
    
    if (isCorrect) {
      const points = currentQuestion.points * multiplier;
      setScore(prev => prev + points);
      setStreak(prev => prev + 1);
      
      // Update multiplier based on streak
      if (streak > 0 && streak % 3 === 0) {
        setMultiplier(prev => Math.min(prev + 0.5, 3));
        unlockAchievement('streak_master');
      }
      
      playSound('correct');
      animateCorrect();
    } else {
      setStreak(0);
      setMultiplier(1);
      playSound('wrong');
      animateWrong();
    }
    
    setUserAnswers([...userAnswers, selectedAnswer]);
    setShowExplanation(true);
    
    // Auto-proceed after showing explanation
    setTimeout(() => {
      if (currentQuestionIndex < currentQuiz.questions.length - 1) {
        nextQuestion();
      } else {
        completeQuiz();
      }
    }, 3000);
  };
  
  const animateCorrect = () => {
    Animated.sequence([
      Animated.timing(scaleAnim, {
        toValue: 1.2,
        duration: 200,
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start();
  };
  
  const animateWrong = () => {
    Animated.sequence([
      Animated.timing(shakeAnim, {
        toValue: 10,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(shakeAnim, {
        toValue: -10,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(shakeAnim, {
        toValue: 10,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(shakeAnim, {
        toValue: 0,
        duration: 100,
        useNativeDriver: true,
      }),
    ]).start();
  };
  
  const nextQuestion = () => {
    setCurrentQuestionIndex(prev => prev + 1);
    setSelectedAnswer(null);
    setShowExplanation(false);
    
    // Update progress animation
    Animated.timing(progressAnim, {
      toValue: (currentQuestionIndex + 1) / currentQuiz!.questions.length,
      duration: 500,
      useNativeDriver: false,
    }).start();
  };
  
  const completeQuiz = () => {
    setQuizCompleted(true);
    playSound('complete');
    
    // Calculate achievements
    if (score >= currentQuiz!.passingScore) {
      unlockAchievement('quiz_master');
    }
    if (score === currentQuiz!.totalPoints) {
      unlockAchievement('perfect_score');
    }
    
    // Submit to leaderboard
    submitToLeaderboard();
  };
  
  const handleTimeUp = () => {
    Alert.alert('Time\'s Up!', 'The quiz time has expired.');
    completeQuiz();
  };
  
  const unlockAchievement = (achievementId: string) => {
    if (!achievements.includes(achievementId)) {
      setAchievements([...achievements, achievementId]);
      playSound('achievement');
      // Show achievement notification
    }
  };
  
  const submitToLeaderboard = () => {
    // In production, submit to API
    const entry: LeaderboardEntry = {
      rank: 0, // Will be calculated
      userId: user?.id || 'guest',
      userName: user?.name || 'Guest',
      score,
      time: (currentQuiz?.timeLimit || 0) - timeRemaining,
    };
    
    // Update local leaderboard
    const updatedLeaderboard = [...leaderboard, entry]
      .sort((a, b) => b.score - a.score || a.time - b.time)
      .map((item, index) => ({ ...item, rank: index + 1 }));
    
    setLeaderboard(updatedLeaderboard);
  };
  
  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };
  
  const renderQuestion = () => {
    if (!currentQuiz || currentQuestionIndex >= currentQuiz.questions.length) {
      return null;
    }
    
    const question = currentQuiz.questions[currentQuestionIndex];
    
    return (
      <Animated.View
        style={[
          styles.questionContainer,
          {
            opacity: fadeAnim,
            transform: [
              { scale: scaleAnim },
              { translateX: shakeAnim },
            ],
          },
        ]}
      >
        <View style={styles.questionHeader}>
          <Text style={[styles.questionNumber, isDark && styles.darkText]}>
            Question {currentQuestionIndex + 1} of {currentQuiz.questions.length}
          </Text>
          <View style={styles.pointsBadge}>
            <Text style={styles.pointsText}>{question.points} pts</Text>
          </View>
        </View>
        
        <Text style={[styles.questionText, isDark && styles.darkText]}>
          {question.question}
        </Text>
        
        {question.questionArabic && (
          <Text style={[styles.questionArabic, isDark && styles.darkText]}>
            {question.questionArabic}
          </Text>
        )}
        
        {renderAnswerOptions(question)}
        
        {showExplanation && (
          <View style={[styles.explanationBox, isDark && styles.darkCard]}>
            <Text style={[styles.explanationTitle, isDark && styles.darkText]}>
              {selectedAnswer === question.correctAnswer ? '✅ Correct!' : '❌ Incorrect'}
            </Text>
            <Text style={[styles.explanationText, isDark && styles.darkSubtext]}>
              {question.explanation}
            </Text>
            {question.reference && (
              <Text style={[styles.referenceText, isDark && styles.darkSubtext]}>
                📖 {question.reference}
              </Text>
            )}
          </View>
        )}
        
        {!showExplanation && (
          <TouchableOpacity
            style={[
              styles.submitButton,
              !selectedAnswer && styles.disabledButton,
            ]}
            onPress={submitAnswer}
            disabled={!selectedAnswer}
          >
            <LinearGradient
              colors={selectedAnswer ? ['#4CAF50', '#45a049'] : ['#ccc', '#aaa']}
              style={styles.submitGradient}
            >
              <Text style={styles.submitText}>Submit Answer</Text>
            </LinearGradient>
          </TouchableOpacity>
        )}
      </Animated.View>
    );
  };
  
  const renderAnswerOptions = (question: Question) => {
    switch (question.type) {
      case 'multiple_choice':
        return (
          <View style={styles.optionsContainer}>
            {question.options?.map((option, index) => (
              <TouchableOpacity
                key={index}
                style={[
                  styles.optionButton,
                  selectedAnswer === index && styles.selectedOption,
                  showExplanation && index === question.correctAnswer && styles.correctOption,
                  showExplanation && selectedAnswer === index && index !== question.correctAnswer && styles.wrongOption,
                  isDark && styles.darkCard,
                ]}
                onPress={() => handleAnswer(index)}
                disabled={showExplanation}
              >
                <Text style={[
                  styles.optionText,
                  selectedAnswer === index && styles.selectedOptionText,
                  isDark && styles.darkText,
                ]}>
                  {option}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        );
      
      case 'true_false':
        return (
          <View style={styles.trueFalseContainer}>
            <TouchableOpacity
              style={[
                styles.trueFalseButton,
                selectedAnswer === 'true' && styles.selectedOption,
                showExplanation && question.correctAnswer === 'true' && styles.correctOption,
                showExplanation && selectedAnswer === 'true' && question.correctAnswer !== 'true' && styles.wrongOption,
              ]}
              onPress={() => handleAnswer('true')}
              disabled={showExplanation}
            >
              <Ionicons name="checkmark-circle" size={40} color="#4CAF50" />
              <Text style={styles.trueFalseText}>True</Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={[
                styles.trueFalseButton,
                selectedAnswer === 'false' && styles.selectedOption,
                showExplanation && question.correctAnswer === 'false' && styles.correctOption,
                showExplanation && selectedAnswer === 'false' && question.correctAnswer !== 'false' && styles.wrongOption,
              ]}
              onPress={() => handleAnswer('false')}
              disabled={showExplanation}
            >
              <Ionicons name="close-circle" size={40} color="#f44336" />
              <Text style={styles.trueFalseText}>False</Text>
            </TouchableOpacity>
          </View>
        );
      
      case 'fill_blank':
        return (
          <View style={styles.fillBlankContainer}>
            <TextInput
              style={[styles.fillBlankInput, isDark && styles.darkInput]}
              placeholder="Type your answer here"
              value={selectedAnswer as string || ''}
              onChangeText={handleAnswer}
              editable={!showExplanation}
            />
          </View>
        );
      
      default:
        return null;
    }
  };
  
  const renderQuizComplete = () => {
    if (!currentQuiz) return null;
    
    const percentage = (score / currentQuiz.totalPoints) * 100;
    const passed = score >= currentQuiz.passingScore;
    
    return (
      <View style={styles.completeContainer}>
        <LottieView
          source={require('../../assets/animations/confetti.json')}
          autoPlay
          loop={false}
          style={styles.confettiAnimation}
        />
        
        <Text style={[styles.completeTitle, isDark && styles.darkText]}>
          Quiz Complete! 🎉
        </Text>
        
        <View style={styles.scoreCard}>
          <LinearGradient
            colors={passed ? ['#4CAF50', '#45a049'] : ['#FF9800', '#F57C00']}
            style={styles.scoreGradient}
          >
            <Text style={styles.scoreText}>{score}</Text>
            <Text style={styles.scoreTotalText}>/ {currentQuiz.totalPoints}</Text>
          </LinearGradient>
          
          <Text style={[styles.percentageText, isDark && styles.darkText]}>
            {percentage.toFixed(0)}%
          </Text>
          
          <Text style={[styles.statusText, passed ? styles.passedText : styles.failedText]}>
            {passed ? 'PASSED' : 'TRY AGAIN'}
          </Text>
        </View>
        
        {achievements.length > 0 && (
          <View style={styles.achievementsContainer}>
            <Text style={[styles.achievementsTitle, isDark && styles.darkText]}>
              Achievements Unlocked!
            </Text>
            <View style={styles.achievementsList}>
              {achievements.map(achievement => (
                <View key={achievement} style={styles.achievementBadge}>
                  <Text style={styles.achievementIcon}>🏆</Text>
                  <Text style={styles.achievementName}>{achievement}</Text>
                </View>
              ))}
            </View>
          </View>
        )}
        
        <View style={styles.completeActions}>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => setShowLeaderboard(true)}
          >
            <LinearGradient
              colors={['#2196F3', '#1976D2']}
              style={styles.actionGradient}
            >
              <Ionicons name="trophy" size={20} color="#fff" />
              <Text style={styles.actionText}>Leaderboard</Text>
            </LinearGradient>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => {
              setQuizCompleted(false);
              setQuizStarted(false);
              startQuiz();
            }}
          >
            <LinearGradient
              colors={['#FF9800', '#F57C00']}
              style={styles.actionGradient}
            >
              <Ionicons name="refresh" size={20} color="#fff" />
              <Text style={styles.actionText}>Retry</Text>
            </LinearGradient>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => {/* Navigate to next quiz */}}
          >
            <LinearGradient
              colors={['#4CAF50', '#45a049']}
              style={styles.actionGradient}
            >
              <Ionicons name="arrow-forward" size={20} color="#fff" />
              <Text style={styles.actionText}>Next Quiz</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </View>
    );
  };
  
  const renderLeaderboard = () => (
    <Modal
      visible={showLeaderboard}
      animationType="slide"
      transparent={true}
      onRequestClose={() => setShowLeaderboard(false)}
    >
      <View style={styles.modalOverlay}>
        <View style={[styles.leaderboardModal, isDark && styles.darkModal]}>
          <View style={styles.modalHeader}>
            <Text style={[styles.modalTitle, isDark && styles.darkText]}>
              🏆 Leaderboard
            </Text>
            <TouchableOpacity onPress={() => setShowLeaderboard(false)}>
              <Ionicons name="close" size={24} color={isDark ? '#fff' : '#333'} />
            </TouchableOpacity>
          </View>
          
          <ScrollView>
            {leaderboard.map((entry, index) => (
              <View key={index} style={[styles.leaderboardEntry, isDark && styles.darkCard]}>
                <Text style={[styles.rankText, index < 3 && styles.topRank]}>
                  {entry.rank}
                </Text>
                <View style={styles.entryInfo}>
                  <Text style={[styles.entryName, isDark && styles.darkText]}>
                    {entry.userName}
                  </Text>
                  <Text style={[styles.entryStats, isDark && styles.darkSubtext]}>
                    Score: {entry.score} • Time: {formatTime(entry.time)}
                  </Text>
                </View>
                {index < 3 && (
                  <Text style={styles.medal}>
                    {index === 0 ? '🥇' : index === 1 ? '🥈' : '🥉'}
                  </Text>
                )}
              </View>
            ))}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
  
  return (
    <SafeAreaView style={[styles.container, isDark && styles.darkContainer]}>
      {!quizStarted && !quizCompleted && currentQuiz && (
        <View style={styles.startContainer}>
          <Text style={[styles.quizTitle, isDark && styles.darkText]}>
            {currentQuiz.title}
          </Text>
          <Text style={[styles.quizSubject, isDark && styles.darkSubtext]}>
            {currentQuiz.subject} • {currentQuiz.difficulty}
          </Text>
          
          <View style={styles.quizInfo}>
            <View style={styles.infoItem}>
              <Ionicons name="help-circle" size={24} color="#4CAF50" />
              <Text style={[styles.infoText, isDark && styles.darkText]}>
                {currentQuiz.questions.length} Questions
              </Text>
            </View>
            <View style={styles.infoItem}>
              <Ionicons name="time" size={24} color="#2196F3" />
              <Text style={[styles.infoText, isDark && styles.darkText]}>
                {formatTime(currentQuiz.timeLimit || 0)}
              </Text>
            </View>
            <View style={styles.infoItem}>
              <Ionicons name="trophy" size={24} color="#FFC107" />
              <Text style={[styles.infoText, isDark && styles.darkText]}>
                {currentQuiz.totalPoints} Points
              </Text>
            </View>
          </View>
          
          <TouchableOpacity style={styles.startButton} onPress={startQuiz}>
            <LinearGradient
              colors={['#4CAF50', '#45a049']}
              style={styles.startGradient}
            >
              <Text style={styles.startText}>Start Quiz</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      )}
      
      {quizStarted && !quizCompleted && (
        <>
          <View style={styles.header}>
            <View style={styles.progressContainer}>
              <Animated.View
                style={[
                  styles.progressBar,
                  {
                    width: progressAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: ['0%', '100%'],
                    }),
                  },
                ]}
              />
            </View>
            
            <View style={styles.headerInfo}>
              <View style={styles.timerContainer}>
                <Ionicons name="time" size={20} color="#2196F3" />
                <Text style={[styles.timerText, isDark && styles.darkText]}>
                  {formatTime(timeRemaining)}
                </Text>
              </View>
              
              <View style={styles.scoreContainer}>
                <Ionicons name="star" size={20} color="#FFC107" />
                <Text style={[styles.scoreHeaderText, isDark && styles.darkText]}>
                  {score}
                </Text>
              </View>
              
              {streak > 0 && (
                <View style={styles.streakContainer}>
                  <Text style={styles.streakText}>🔥 {streak}</Text>
                  {multiplier > 1 && (
                    <Text style={styles.multiplierText}>x{multiplier}</Text>
                  )}
                </View>
              )}
            </View>
          </View>
          
          <ScrollView showsVerticalScrollIndicator={false}>
            {renderQuestion()}
          </ScrollView>
        </>
      )}
      
      {quizCompleted && renderQuizComplete()}
      {renderLeaderboard()}
    </SafeAreaView>
  );
};

// Add TextInput import
import { TextInput } from 'react-native';

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  startContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  quizTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: '#1a1a1a',
    marginBottom: 10,
    textAlign: 'center',
  },
  quizSubject: {
    fontSize: 16,
    color: '#666',
    marginBottom: 30,
  },
  quizInfo: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
    marginBottom: 40,
  },
  infoItem: {
    alignItems: 'center',
  },
  infoText: {
    fontSize: 14,
    color: '#1a1a1a',
    marginTop: 5,
  },
  startButton: {
    width: '80%',
  },
  startGradient: {
    paddingVertical: 15,
    borderRadius: 25,
    alignItems: 'center',
  },
  startText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#fff',
  },
  header: {
    padding: 15,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  progressContainer: {
    height: 8,
    backgroundColor: '#e0e0e0',
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 10,
  },
  progressBar: {
    height: '100%',
    backgroundColor: '#4CAF50',
    borderRadius: 4,
  },
  headerInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  timerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  timerText: {
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 5,
    color: '#1a1a1a',
  },
  scoreContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  scoreHeaderText: {
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 5,
    color: '#1a1a1a',
  },
  streakContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff3e0',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 15,
  },
  streakText: {
    fontSize: 16,
    fontWeight: '600',
  },
  multiplierText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FF9800',
    marginLeft: 5,
  },
  questionContainer: {
    padding: 20,
  },
  questionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  questionNumber: {
    fontSize: 14,
    color: '#666',
  },
  pointsBadge: {
    backgroundColor: '#FFC107',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 15,
  },
  pointsText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#fff',
  },
  questionText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1a1a1a',
    marginBottom: 10,
    lineHeight: 26,
  },
  questionArabic: {
    fontSize: 20,
    fontFamily: 'Amiri',
    textAlign: 'right',
    color: '#4CAF50',
    marginBottom: 20,
  },
  optionsContainer: {
    marginBottom: 20,
  },
  optionButton: {
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 10,
    marginBottom: 10,
    borderWidth: 2,
    borderColor: '#e0e0e0',
  },
  selectedOption: {
    borderColor: '#4CAF50',
    backgroundColor: '#e8f5e9',
  },
  correctOption: {
    borderColor: '#4CAF50',
    backgroundColor: '#c8e6c9',
  },
  wrongOption: {
    borderColor: '#f44336',
    backgroundColor: '#ffcdd2',
  },
  optionText: {
    fontSize: 16,
    color: '#1a1a1a',
  },
  selectedOptionText: {
    fontWeight: '600',
  },
  trueFalseContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 20,
  },
  trueFalseButton: {
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#fff',
    borderRadius: 15,
    borderWidth: 2,
    borderColor: '#e0e0e0',
    width: '45%',
  },
  trueFalseText: {
    fontSize: 16,
    fontWeight: '600',
    marginTop: 10,
  },
  fillBlankContainer: {
    marginBottom: 20,
  },
  fillBlankInput: {
    backgroundColor: '#fff',
    borderWidth: 2,
    borderColor: '#e0e0e0',
    borderRadius: 10,
    padding: 15,
    fontSize: 16,
  },
  darkInput: {
    backgroundColor: '#1e1e1e',
    borderColor: '#444',
    color: '#fff',
  },
  explanationBox: {
    backgroundColor: '#f0f8ff',
    padding: 15,
    borderRadius: 10,
    marginTop: 15,
  },
  explanationTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 5,
  },
  explanationText: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
  referenceText: {
    fontSize: 12,
    color: '#4CAF50',
    marginTop: 5,
    fontStyle: 'italic',
  },
  submitButton: {
    marginTop: 20,
  },
  disabledButton: {
    opacity: 0.5,
  },
  submitGradient: {
    paddingVertical: 12,
    borderRadius: 25,
    alignItems: 'center',
  },
  submitText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  completeContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  confettiAnimation: {
    position: 'absolute',
    width: width,
    height: height,
  },
  completeTitle: {
    fontSize: 32,
    fontWeight: '700',
    color: '#1a1a1a',
    marginBottom: 30,
  },
  scoreCard: {
    alignItems: 'center',
    marginBottom: 30,
  },
  scoreGradient: {
    width: 150,
    height: 150,
    borderRadius: 75,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 15,
  },
  scoreText: {
    fontSize: 48,
    fontWeight: '700',
    color: '#fff',
  },
  scoreTotalText: {
    fontSize: 18,
    color: '#fff',
    opacity: 0.9,
  },
  percentageText: {
    fontSize: 24,
    fontWeight: '600',
    color: '#1a1a1a',
    marginBottom: 5,
  },
  statusText: {
    fontSize: 18,
    fontWeight: '700',
  },
  passedText: {
    color: '#4CAF50',
  },
  failedText: {
    color: '#f44336',
  },
  achievementsContainer: {
    marginBottom: 30,
  },
  achievementsTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1a1a1a',
    marginBottom: 10,
    textAlign: 'center',
  },
  achievementsList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
  achievementBadge: {
    backgroundColor: '#fff',
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 20,
    margin: 5,
    flexDirection: 'row',
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  achievementIcon: {
    fontSize: 16,
    marginRight: 5,
  },
  achievementName: {
    fontSize: 12,
    fontWeight: '600',
    color: '#666',
  },
  completeActions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
  },
  actionButton: {
    flex: 1,
    marginHorizontal: 5,
  },
  actionGradient: {
    flexDirection: 'row',
    paddingVertical: 10,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#fff',
    marginLeft: 5,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  leaderboardModal: {
    backgroundColor: '#fff',
    borderRadius: 20,
    width: '90%',
    maxHeight: '80%',
    padding: 20,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1a1a1a',
  },
  leaderboardEntry: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
    backgroundColor: '#f5f5f5',
    borderRadius: 10,
    marginBottom: 10,
  },
  rankText: {
    fontSize: 20,
    fontWeight: '700',
    color: '#666',
    width: 40,
  },
  topRank: {
    color: '#FFC107',
  },
  entryInfo: {
    flex: 1,
    marginLeft: 15,
  },
  entryName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1a1a1a',
  },
  entryStats: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
  medal: {
    fontSize: 24,
  },
  // Dark mode styles
  darkContainer: {
    backgroundColor: '#121212',
  },
  darkCard: {
    backgroundColor: '#1e1e1e',
    borderColor: '#444',
  },
  darkModal: {
    backgroundColor: '#1e1e1e',
  },
  darkText: {
    color: '#fff',
  },
  darkSubtext: {
    color: '#aaa',
  },
});