import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Modal,
  Alert,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useAgeBasedEducation } from '../../../lib/hooks/useAgeBasedEducation';
import { useAuth } from '../../../lib/auth';
import { useTheme } from '../../../lib/use-theme-config';
import { AgeGroupSelector } from '../components/AgeGroupSelector';
import { AgeFilteredContent } from '../components/AgeFilteredContent';

const { width } = Dimensions.get('window');

export const EducationHome: React.FC = () => {
  const navigation = useNavigation();
  const { user } = useAuth();
  const { theme } = useTheme();
  const {
    selectedChild,
    children,
    selectChild,
    ageAppropriateContent,
    recommendedContent,
    learningPaths,
    fetchLearningPaths,
    availableClasses,
    fetchAvailableClasses,
    homeworkAssignments,
    fetchHomework,
  } = useAgeBasedEducation();

  const [showAgeSelector, setShowAgeSelector] = useState(!selectedChild);
  const [selectedTab, setSelectedTab] = useState<'explore' | 'my-learning' | 'classes' | 'homework'>('explore');
  const [selectedSubject, setSelectedSubject] = useState<string | undefined>();
  
  const isDark = theme === 'dark';
  const isParent = user?.role === 'PARENT';

  useEffect(() => {
    // Load initial data
    if (selectedChild) {
      fetchLearningPaths();
      fetchAvailableClasses();
      fetchHomework(selectedChild.id);
    }
  }, [selectedChild]);

  const handleAgeGroupSelect = (ageGroup: string) => {
    // For users selecting their own age group
    setShowAgeSelector(false);
    // This would update the user's profile with the selected age tier
  };

  const handleContentSelect = (content: any) => {
    navigation.navigate('ContentViewer', { content });
  };

  const renderHeader = () => (
    <View style={styles.header}>
      <View style={styles.headerTop}>
        <View>
          <Text style={[styles.greeting, isDark && styles.darkText]}>
            Assalamu Alaikum 👋
          </Text>
          <Text style={[styles.userName, isDark && styles.darkText]}>
            {selectedChild ? selectedChild.name : user?.name}
          </Text>
        </View>
        
        {isParent && children.length > 0 && (
          <TouchableOpacity
            style={styles.switchChildButton}
            onPress={() => setShowAgeSelector(true)}
          >
            <Ionicons name="people" size={20} color="#4CAF50" />
            <Text style={styles.switchChildText}>Switch Child</Text>
          </TouchableOpacity>
        )}
      </View>
      
      {selectedChild && (
        <View style={styles.childInfo}>
          <Text style={[styles.childInfoText, isDark && styles.darkSubtext]}>
            Learning as: {selectedChild.name} • {selectedChild.ageTier.replace(/_/g, ' ')} • {selectedChild.gradeLevel}
          </Text>
        </View>
      )}
    </View>
  );

  const renderQuickStats = () => (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={styles.statsContainer}
    >
      <LinearGradient
        colors={['#4CAF50', '#45a049']}
        style={styles.statCard}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <Text style={styles.statNumber}>
          {ageAppropriateContent.filter(c => c.status === 'COMPLETED').length}
        </Text>
        <Text style={styles.statLabel}>Completed</Text>
      </LinearGradient>
      
      <LinearGradient
        colors={['#2196F3', '#1976D2']}
        style={styles.statCard}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <Text style={styles.statNumber}>
          {ageAppropriateContent.filter(c => c.status === 'IN_PROGRESS').length}
        </Text>
        <Text style={styles.statLabel}>In Progress</Text>
      </LinearGradient>
      
      <LinearGradient
        colors={['#FF9800', '#F57C00']}
        style={styles.statCard}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <Text style={styles.statNumber}>
          {homeworkAssignments.filter(h => !h.submitted).length}
        </Text>
        <Text style={styles.statLabel}>Homework Due</Text>
      </LinearGradient>
      
      <LinearGradient
        colors={['#9C27B0', '#7B1FA2']}
        style={styles.statCard}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <Text style={styles.statNumber}>
          {availableClasses.length}
        </Text>
        <Text style={styles.statLabel}>Classes</Text>
      </LinearGradient>
    </ScrollView>
  );

  const renderTabs = () => (
    <View style={styles.tabContainer}>
      {['explore', 'my-learning', 'classes', 'homework'].map((tab) => (
        <TouchableOpacity
          key={tab}
          style={[
            styles.tab,
            selectedTab === tab && styles.selectedTab,
          ]}
          onPress={() => setSelectedTab(tab as any)}
        >
          <Text
            style={[
              styles.tabText,
              selectedTab === tab && styles.selectedTabText,
              isDark && styles.darkText,
            ]}
          >
            {tab.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );

  const renderSubjectFilters = () => {
    const subjects = [
      { id: 'QURAN', label: 'Quran', emoji: '📖' },
      { id: 'HADITH', label: 'Hadith', emoji: '💬' },
      { id: 'SEERAH', label: 'Seerah', emoji: '👤' },
      { id: 'FIQH', label: 'Fiqh', emoji: '⚖️' },
      { id: 'ARABIC_LANGUAGE', label: 'Arabic', emoji: '🔤' },
      { id: 'DUA_DHIKR', label: 'Dua', emoji: '🤲' },
    ];

    return (
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.subjectFilters}
      >
        <TouchableOpacity
          style={[
            styles.subjectChip,
            !selectedSubject && styles.selectedSubjectChip,
          ]}
          onPress={() => setSelectedSubject(undefined)}
        >
          <Text style={styles.subjectEmoji}>✨</Text>
          <Text
            style={[
              styles.subjectText,
              !selectedSubject && styles.selectedSubjectText,
            ]}
          >
            All
          </Text>
        </TouchableOpacity>
        
        {subjects.map(subject => (
          <TouchableOpacity
            key={subject.id}
            style={[
              styles.subjectChip,
              selectedSubject === subject.id && styles.selectedSubjectChip,
            ]}
            onPress={() => setSelectedSubject(subject.id)}
          >
            <Text style={styles.subjectEmoji}>{subject.emoji}</Text>
            <Text
              style={[
                styles.subjectText,
                selectedSubject === subject.id && styles.selectedSubjectText,
              ]}
            >
              {subject.label}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    );
  };

  const renderLearningPaths = () => (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>
        <Text style={[styles.sectionTitle, isDark && styles.darkText]}>
          Recommended Learning Paths
        </Text>
        <TouchableOpacity>
          <Text style={styles.seeAll}>See All</Text>
        </TouchableOpacity>
      </View>
      
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        {learningPaths.slice(0, 5).map((path, index) => (
          <TouchableOpacity
            key={path.id}
            style={[styles.pathCard, isDark && styles.darkCard]}
            onPress={() => navigation.navigate('LearningPath', { path })}
          >
            <LinearGradient
              colors={['#4CAF50', '#45a049']}
              style={styles.pathGradient}
            >
              <Text style={styles.pathNumber}>{index + 1}</Text>
            </LinearGradient>
            <Text style={[styles.pathTitle, isDark && styles.darkText]} numberOfLines={2}>
              {path.title}
            </Text>
            <Text style={[styles.pathDuration, isDark && styles.darkSubtext]}>
              {path.estimatedDuration} hours
            </Text>
            <View style={styles.pathProgress}>
              <View style={styles.pathProgressBar}>
                <View style={[styles.pathProgressFill, { width: '0%' }]} />
              </View>
              <Text style={[styles.pathProgressText, isDark && styles.darkSubtext]}>
                Not Started
              </Text>
            </View>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );

  const renderContent = () => {
    switch (selectedTab) {
      case 'explore':
        return (
          <>
            {renderSubjectFilters()}
            <AgeFilteredContent
              ageTier={selectedChild?.ageTier}
              subject={selectedSubject}
              onContentSelect={handleContentSelect}
            />
          </>
        );
      
      case 'my-learning':
        return (
          <>
            {renderLearningPaths()}
            <View style={styles.section}>
              <Text style={[styles.sectionTitle, isDark && styles.darkText]}>
                Continue Learning
              </Text>
              <AgeFilteredContent
                ageTier={selectedChild?.ageTier}
                onContentSelect={handleContentSelect}
              />
            </View>
          </>
        );
      
      case 'classes':
        return (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, isDark && styles.darkText]}>
              Weekend Islamic School Classes
            </Text>
            {availableClasses.map(cls => (
              <TouchableOpacity
                key={cls.id}
                style={[styles.classCard, isDark && styles.darkCard]}
                onPress={() => navigation.navigate('ClassDetails', { class: cls })}
              >
                <View style={styles.classHeader}>
                  <Text style={[styles.className, isDark && styles.darkText]}>
                    {cls.name}
                  </Text>
                  <Text style={[styles.classTime, isDark && styles.darkSubtext]}>
                    {cls.dayOfWeek} {cls.startTime}
                  </Text>
                </View>
                <Text style={[styles.classTeacher, isDark && styles.darkSubtext]}>
                  Teacher: {cls.teacherName}
                </Text>
                <View style={styles.classFooter}>
                  <Text style={[styles.classSeats, isDark && styles.darkSubtext]}>
                    {cls.currentStudents}/{cls.maxStudents} enrolled
                  </Text>
                  <TouchableOpacity style={styles.enrollButton}>
                    <Text style={styles.enrollButtonText}>Enroll</Text>
                  </TouchableOpacity>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        );
      
      case 'homework':
        return (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, isDark && styles.darkText]}>
              Homework Assignments
            </Text>
            {homeworkAssignments.length === 0 ? (
              <View style={styles.emptyHomework}>
                <Text style={styles.emptyIcon}>📝</Text>
                <Text style={[styles.emptyText, isDark && styles.darkText]}>
                  No homework assigned yet
                </Text>
              </View>
            ) : (
              homeworkAssignments.map(hw => (
                <TouchableOpacity
                  key={hw.id}
                  style={[styles.homeworkCard, isDark && styles.darkCard]}
                  onPress={() => navigation.navigate('HomeworkDetails', { homework: hw })}
                >
                  <View style={styles.homeworkHeader}>
                    <Text style={[styles.homeworkTitle, isDark && styles.darkText]}>
                      {hw.title}
                    </Text>
                    <Text style={[styles.homeworkDue, hw.isOverdue && styles.overdue]}>
                      Due: {new Date(hw.dueDate).toLocaleDateString()}
                    </Text>
                  </View>
                  <Text style={[styles.homeworkClass, isDark && styles.darkSubtext]}>
                    {hw.className}
                  </Text>
                  {hw.submitted ? (
                    <View style={styles.submittedBadge}>
                      <Ionicons name="checkmark-circle" size={16} color="#4CAF50" />
                      <Text style={styles.submittedText}>Submitted</Text>
                    </View>
                  ) : (
                    <TouchableOpacity style={styles.submitButton}>
                      <Text style={styles.submitButtonText}>Submit</Text>
                    </TouchableOpacity>
                  )}
                </TouchableOpacity>
              ))
            )}
          </View>
        );
      
      default:
        return null;
    }
  };

  return (
    <SafeAreaView style={[styles.container, isDark && styles.darkContainer]}>
      {renderHeader()}
      {renderQuickStats()}
      {renderTabs()}
      
      <ScrollView showsVerticalScrollIndicator={false}>
        {renderContent()}
      </ScrollView>
      
      <Modal
        visible={showAgeSelector}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowAgeSelector(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, isDark && styles.darkModal]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, isDark && styles.darkText]}>
                {isParent ? 'Select Child' : 'Select Your Age Group'}
              </Text>
              <TouchableOpacity onPress={() => setShowAgeSelector(false)}>
                <Ionicons name="close" size={24} color={isDark ? '#fff' : '#333'} />
              </TouchableOpacity>
            </View>
            
            {isParent && children.length > 0 ? (
              <ScrollView>
                {children.map(child => (
                  <TouchableOpacity
                    key={child.id}
                    style={[styles.childOption, isDark && styles.darkCard]}
                    onPress={() => {
                      selectChild(child.id);
                      setShowAgeSelector(false);
                    }}
                  >
                    <View style={styles.childAvatar}>
                      <Text style={styles.childAvatarText}>
                        {child.name.charAt(0).toUpperCase()}
                      </Text>
                    </View>
                    <View style={styles.childDetails}>
                      <Text style={[styles.childName, isDark && styles.darkText]}>
                        {child.name}
                      </Text>
                      <Text style={[styles.childGrade, isDark && styles.darkSubtext]}>
                        {child.gradeLevel} • {child.ageTier.replace(/_/g, ' ')}
                      </Text>
                    </View>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            ) : (
              <AgeGroupSelector
                onSelect={handleAgeGroupSelect}
                isParentMode={isParent}
              />
            )}
          </View>
        </View>
      </Modal>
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
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  greeting: {
    fontSize: 14,
    color: '#666',
    marginBottom: 3,
  },
  userName: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1a1a1a',
  },
  switchChildButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: '#e8f5e9',
    borderRadius: 20,
  },
  switchChildText: {
    fontSize: 12,
    color: '#4CAF50',
    fontWeight: '600',
    marginLeft: 5,
  },
  childInfo: {
    marginTop: 10,
    paddingHorizontal: 10,
    paddingVertical: 5,
    backgroundColor: '#fff',
    borderRadius: 10,
  },
  childInfoText: {
    fontSize: 12,
    color: '#666',
  },
  statsContainer: {
    paddingHorizontal: 15,
    marginBottom: 20,
  },
  statCard: {
    width: 100,
    padding: 15,
    borderRadius: 15,
    marginHorizontal: 5,
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 24,
    fontWeight: '700',
    color: '#fff',
    marginBottom: 3,
  },
  statLabel: {
    fontSize: 11,
    color: '#fff',
    opacity: 0.9,
  },
  tabContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    marginBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  tab: {
    paddingVertical: 12,
    paddingHorizontal: 5,
    marginRight: 20,
  },
  selectedTab: {
    borderBottomWidth: 3,
    borderBottomColor: '#4CAF50',
  },
  tabText: {
    fontSize: 14,
    color: '#666',
  },
  selectedTabText: {
    color: '#4CAF50',
    fontWeight: '600',
  },
  subjectFilters: {
    paddingHorizontal: 15,
    marginBottom: 15,
  },
  subjectChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 15,
    paddingVertical: 8,
    backgroundColor: '#fff',
    borderRadius: 20,
    marginRight: 10,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  selectedSubjectChip: {
    backgroundColor: '#4CAF50',
    borderColor: '#4CAF50',
  },
  subjectEmoji: {
    fontSize: 16,
    marginRight: 5,
  },
  subjectText: {
    fontSize: 13,
    color: '#666',
    fontWeight: '500',
  },
  selectedSubjectText: {
    color: '#fff',
  },
  section: {
    paddingHorizontal: 20,
    marginBottom: 25,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1a1a1a',
  },
  seeAll: {
    fontSize: 13,
    color: '#4CAF50',
    fontWeight: '500',
  },
  pathCard: {
    width: 150,
    padding: 15,
    backgroundColor: '#fff',
    borderRadius: 15,
    marginRight: 10,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  pathGradient: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  pathNumber: {
    fontSize: 18,
    fontWeight: '700',
    color: '#fff',
  },
  pathTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1a1a1a',
    marginBottom: 5,
  },
  pathDuration: {
    fontSize: 11,
    color: '#666',
    marginBottom: 10,
  },
  pathProgress: {
    marginTop: 5,
  },
  pathProgressBar: {
    height: 4,
    backgroundColor: '#e0e0e0',
    borderRadius: 2,
    marginBottom: 3,
  },
  pathProgressFill: {
    height: '100%',
    backgroundColor: '#4CAF50',
    borderRadius: 2,
  },
  pathProgressText: {
    fontSize: 10,
    color: '#666',
  },
  classCard: {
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
  classHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 5,
  },
  className: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1a1a1a',
  },
  classTime: {
    fontSize: 12,
    color: '#666',
  },
  classTeacher: {
    fontSize: 13,
    color: '#666',
    marginBottom: 10,
  },
  classFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  classSeats: {
    fontSize: 12,
    color: '#666',
  },
  enrollButton: {
    paddingHorizontal: 15,
    paddingVertical: 6,
    backgroundColor: '#4CAF50',
    borderRadius: 15,
  },
  enrollButtonText: {
    fontSize: 12,
    color: '#fff',
    fontWeight: '600',
  },
  homeworkCard: {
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
  homeworkHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 5,
  },
  homeworkTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1a1a1a',
    flex: 1,
  },
  homeworkDue: {
    fontSize: 12,
    color: '#666',
  },
  overdue: {
    color: '#f44336',
  },
  homeworkClass: {
    fontSize: 13,
    color: '#666',
    marginBottom: 10,
  },
  submittedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  submittedText: {
    fontSize: 12,
    color: '#4CAF50',
    marginLeft: 5,
  },
  submitButton: {
    paddingHorizontal: 15,
    paddingVertical: 6,
    backgroundColor: '#2196F3',
    borderRadius: 15,
    alignSelf: 'flex-start',
  },
  submitButtonText: {
    fontSize: 12,
    color: '#fff',
    fontWeight: '600',
  },
  emptyHomework: {
    alignItems: 'center',
    padding: 40,
  },
  emptyIcon: {
    fontSize: 50,
    marginBottom: 10,
  },
  emptyText: {
    fontSize: 14,
    color: '#666',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 25,
    borderTopRightRadius: 25,
    maxHeight: '80%',
    paddingBottom: 20,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#1a1a1a',
  },
  childOption: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
    marginHorizontal: 20,
    marginVertical: 5,
    backgroundColor: '#f5f5f5',
    borderRadius: 10,
  },
  childAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#4CAF50',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  childAvatarText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#fff',
  },
  childDetails: {
    flex: 1,
  },
  childName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1a1a1a',
    marginBottom: 2,
  },
  childGrade: {
    fontSize: 12,
    color: '#666',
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
  darkModal: {
    backgroundColor: '#1a1a1a',
  },
});