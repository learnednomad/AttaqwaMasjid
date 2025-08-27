import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  RefreshControl,
  Image,
  Switch,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useEducation } from '../../../api/education';
import { useAuth } from '../../../lib/auth';
import { useTheme } from '../../../lib/use-theme-config';

interface ChildProgress {
  id: string;
  name: string;
  ageTier: string;
  gradeLevel: string;
  avatar?: string;
  stats: {
    contentCompleted: number;
    averageQuizScore: number;
    timeSpentToday: number;
    currentStreak: number;
  };
  recentActivity: Array<{
    title: string;
    subject: string;
    progress: number;
    timeSpent: number;
    lastAccessed: Date;
  }>;
  achievements: Array<{
    title: string;
    earnedAt: Date;
    points: number;
  }>;
}

export const ParentDashboard: React.FC = () => {
  const { user } = useAuth();
  const { theme } = useTheme();
  const { getParentDashboard, restrictContent } = useEducation();
  
  const [children, setChildren] = useState<ChildProgress[]>([]);
  const [selectedChild, setSelectedChild] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [notifications, setNotifications] = useState(true);
  const [screenTimeLimit, setScreenTimeLimit] = useState(60); // minutes
  
  const isDark = theme === 'dark';

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    try {
      const data = await getParentDashboard();
      setChildren(data.children);
      if (data.children.length > 0 && !selectedChild) {
        setSelectedChild(data.children[0].id);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to load dashboard');
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadDashboard();
    setRefreshing(false);
  };

  const selectedChildData = children.find(c => c.id === selectedChild);

  const formatTime = (minutes: number): string => {
    if (minutes < 60) return `${minutes}m`;
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours}h ${mins}m`;
  };

  const getProgressColor = (progress: number): string[] => {
    if (progress >= 80) return ['#4CAF50', '#45a049'];
    if (progress >= 50) return ['#FFC107', '#ffb300'];
    return ['#FF9800', '#fb8c00'];
  };

  const renderChildSelector = () => (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={styles.childSelector}
    >
      {children.map(child => (
        <TouchableOpacity
          key={child.id}
          onPress={() => setSelectedChild(child.id)}
          style={[
            styles.childTab,
            selectedChild === child.id && styles.selectedChildTab,
          ]}
        >
          <View style={styles.childAvatar}>
            <Text style={styles.avatarText}>
              {child.name.charAt(0).toUpperCase()}
            </Text>
          </View>
          <Text
            style={[
              styles.childName,
              selectedChild === child.id && styles.selectedChildName,
              isDark && styles.darkText,
            ]}
          >
            {child.name}
          </Text>
        </TouchableOpacity>
      ))}
    </ScrollView>
  );

  const renderStats = () => {
    if (!selectedChildData) return null;
    
    const { stats } = selectedChildData;
    
    return (
      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <Ionicons name="book" size={24} color="#4CAF50" />
          <Text style={[styles.statValue, isDark && styles.darkText]}>
            {stats.contentCompleted}
          </Text>
          <Text style={[styles.statLabel, isDark && styles.darkSubtext]}>
            Lessons
          </Text>
        </View>
        
        <View style={styles.statCard}>
          <Ionicons name="trophy" size={24} color="#FFC107" />
          <Text style={[styles.statValue, isDark && styles.darkText]}>
            {Math.round(stats.averageQuizScore)}%
          </Text>
          <Text style={[styles.statLabel, isDark && styles.darkSubtext]}>
            Quiz Avg
          </Text>
        </View>
        
        <View style={styles.statCard}>
          <Ionicons name="time" size={24} color="#2196F3" />
          <Text style={[styles.statValue, isDark && styles.darkText]}>
            {formatTime(stats.timeSpentToday)}
          </Text>
          <Text style={[styles.statLabel, isDark && styles.darkSubtext]}>
            Today
          </Text>
        </View>
        
        <View style={styles.statCard}>
          <Ionicons name="flame" size={24} color="#FF5722" />
          <Text style={[styles.statValue, isDark && styles.darkText]}>
            {stats.currentStreak}
          </Text>
          <Text style={[styles.statLabel, isDark && styles.darkSubtext]}>
            Day Streak
          </Text>
        </View>
      </View>
    );
  };

  const renderRecentActivity = () => {
    if (!selectedChildData) return null;
    
    return (
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, isDark && styles.darkText]}>
          Recent Learning Activity
        </Text>
        
        {selectedChildData.recentActivity.map((activity, index) => (
          <View key={index} style={[styles.activityCard, isDark && styles.darkCard]}>
            <View style={styles.activityHeader}>
              <Text style={[styles.activityTitle, isDark && styles.darkText]}>
                {activity.title}
              </Text>
              <Text style={[styles.activitySubject, isDark && styles.darkSubtext]}>
                {activity.subject}
              </Text>
            </View>
            
            <View style={styles.progressContainer}>
              <View style={styles.progressBar}>
                <LinearGradient
                  colors={getProgressColor(activity.progress)}
                  style={[styles.progressFill, { width: `${activity.progress}%` }]}
                />
              </View>
              <Text style={[styles.progressText, isDark && styles.darkSubtext]}>
                {activity.progress}%
              </Text>
            </View>
            
            <View style={styles.activityFooter}>
              <Text style={[styles.activityTime, isDark && styles.darkSubtext]}>
                {formatTime(activity.timeSpent)} spent
              </Text>
              <Text style={[styles.activityDate, isDark && styles.darkSubtext]}>
                {new Date(activity.lastAccessed).toLocaleDateString()}
              </Text>
            </View>
          </View>
        ))}
      </View>
    );
  };

  const renderAchievements = () => {
    if (!selectedChildData || selectedChildData.achievements.length === 0) {
      return null;
    }
    
    return (
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, isDark && styles.darkText]}>
          Recent Achievements 🏆
        </Text>
        
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {selectedChildData.achievements.map((achievement, index) => (
            <View key={index} style={[styles.achievementCard, isDark && styles.darkCard]}>
              <Text style={styles.achievementIcon}>🌟</Text>
              <Text style={[styles.achievementTitle, isDark && styles.darkText]}>
                {achievement.title}
              </Text>
              <Text style={[styles.achievementPoints, isDark && styles.darkSubtext]}>
                +{achievement.points} pts
              </Text>
            </View>
          ))}
        </ScrollView>
      </View>
    );
  };

  const renderParentControls = () => (
    <View style={[styles.section, styles.controlsSection]}>
      <Text style={[styles.sectionTitle, isDark && styles.darkText]}>
        Parent Controls
      </Text>
      
      <View style={[styles.controlCard, isDark && styles.darkCard]}>
        <View style={styles.controlRow}>
          <View style={styles.controlLeft}>
            <Ionicons name="notifications" size={20} color="#4CAF50" />
            <Text style={[styles.controlLabel, isDark && styles.darkText]}>
              Progress Notifications
            </Text>
          </View>
          <Switch
            value={notifications}
            onValueChange={setNotifications}
            trackColor={{ false: '#767577', true: '#4CAF50' }}
            thumbColor="#fff"
          />
        </View>
        
        <View style={styles.controlRow}>
          <View style={styles.controlLeft}>
            <Ionicons name="timer" size={20} color="#FF9800" />
            <Text style={[styles.controlLabel, isDark && styles.darkText]}>
              Daily Screen Time Limit
            </Text>
          </View>
          <View style={styles.timeSelector}>
            <TouchableOpacity
              onPress={() => setScreenTimeLimit(Math.max(30, screenTimeLimit - 15))}
              style={styles.timeButton}
            >
              <Text style={styles.timeButtonText}>-</Text>
            </TouchableOpacity>
            <Text style={[styles.timeValue, isDark && styles.darkText]}>
              {screenTimeLimit} min
            </Text>
            <TouchableOpacity
              onPress={() => setScreenTimeLimit(Math.min(180, screenTimeLimit + 15))}
              style={styles.timeButton}
            >
              <Text style={styles.timeButtonText}>+</Text>
            </TouchableOpacity>
          </View>
        </View>
        
        <TouchableOpacity style={styles.restrictButton}>
          <Ionicons name="shield-checkmark" size={20} color="#fff" />
          <Text style={styles.restrictButtonText}>Manage Content Restrictions</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={[styles.container, isDark && styles.darkContainer]}>
      <View style={styles.header}>
        <Text style={[styles.headerTitle, isDark && styles.darkText]}>
          Parent Dashboard
        </Text>
        <Text style={[styles.headerSubtitle, isDark && styles.darkSubtext]}>
          Monitor your children's Islamic learning journey
        </Text>
      </View>
      
      {renderChildSelector()}
      
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {renderStats()}
        {renderRecentActivity()}
        {renderAchievements()}
        {renderParentControls()}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    paddingHorizontal: 20,
    paddingVertical: 15,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: '#1a1a1a',
    marginBottom: 5,
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#666',
  },
  childSelector: {
    maxHeight: 100,
    paddingHorizontal: 15,
    marginBottom: 20,
  },
  childTab: {
    alignItems: 'center',
    marginHorizontal: 10,
    paddingVertical: 10,
  },
  selectedChildTab: {
    borderBottomWidth: 3,
    borderBottomColor: '#4CAF50',
  },
  childAvatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#4CAF50',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 5,
  },
  avatarText: {
    color: '#fff',
    fontSize: 20,
    fontWeight: '600',
  },
  childName: {
    fontSize: 12,
    color: '#666',
  },
  selectedChildName: {
    color: '#4CAF50',
    fontWeight: '600',
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: 15,
    marginBottom: 20,
  },
  statCard: {
    alignItems: 'center',
    padding: 10,
    backgroundColor: '#fff',
    borderRadius: 15,
    minWidth: 75,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  statValue: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1a1a1a',
    marginVertical: 5,
  },
  statLabel: {
    fontSize: 11,
    color: '#666',
  },
  section: {
    paddingHorizontal: 20,
    marginBottom: 25,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#1a1a1a',
    marginBottom: 15,
  },
  activityCard: {
    backgroundColor: '#fff',
    borderRadius: 15,
    padding: 15,
    marginBottom: 10,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  activityHeader: {
    marginBottom: 10,
  },
  activityTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1a1a1a',
    marginBottom: 3,
  },
  activitySubject: {
    fontSize: 12,
    color: '#666',
  },
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  progressBar: {
    flex: 1,
    height: 8,
    backgroundColor: '#e0e0e0',
    borderRadius: 4,
    marginRight: 10,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
  },
  progressText: {
    fontSize: 12,
    color: '#666',
    minWidth: 35,
  },
  activityFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  activityTime: {
    fontSize: 12,
    color: '#666',
  },
  activityDate: {
    fontSize: 12,
    color: '#666',
  },
  achievementCard: {
    backgroundColor: '#fff',
    borderRadius: 15,
    padding: 15,
    marginRight: 10,
    alignItems: 'center',
    minWidth: 120,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  achievementIcon: {
    fontSize: 30,
    marginBottom: 5,
  },
  achievementTitle: {
    fontSize: 12,
    fontWeight: '600',
    color: '#1a1a1a',
    textAlign: 'center',
    marginBottom: 3,
  },
  achievementPoints: {
    fontSize: 11,
    color: '#4CAF50',
    fontWeight: '600',
  },
  controlsSection: {
    marginBottom: 40,
  },
  controlCard: {
    backgroundColor: '#fff',
    borderRadius: 15,
    padding: 20,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  controlRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  controlLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  controlLabel: {
    fontSize: 14,
    color: '#1a1a1a',
    marginLeft: 10,
  },
  timeSelector: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  timeButton: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#f0f0f0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  timeButtonText: {
    fontSize: 18,
    color: '#666',
  },
  timeValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1a1a1a',
    marginHorizontal: 15,
  },
  restrictButton: {
    flexDirection: 'row',
    backgroundColor: '#FF9800',
    borderRadius: 10,
    padding: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  restrictButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 8,
  },
  // Dark mode styles
  darkContainer: {
    backgroundColor: '#121212',
  },
  darkText: {
    color: '#fff',
  },
  darkSubtext: {
    color: '#aaa',
  },
  darkCard: {
    backgroundColor: '#1e1e1e',
  },
});