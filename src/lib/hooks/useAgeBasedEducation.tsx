import { useState, useEffect, useCallback, createContext, useContext, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { educationAPI } from '../../api/education/age-filtering-api';
import { useAuth } from '../auth';

// Types
interface Child {
  id: string;
  name: string;
  ageTier: string;
  gradeLevel: string;
  birthDate?: string;
}

interface FamilyAccount {
  id: string;
  familyName: string;
  children: Child[];
  primaryParentId: string;
  secondaryParentId?: string;
}

interface ContentItem {
  id: string;
  title: string;
  description: string;
  contentType: string;
  subject: string;
  ageTier: string;
  difficultyLevel: string;
  estimatedDuration: number;
  progress: number;
  status: 'NOT_STARTED' | 'IN_PROGRESS' | 'COMPLETED';
}

interface EducationContextType {
  // Family Management
  familyAccount: FamilyAccount | null;
  selectedChild: Child | null;
  children: Child[];
  setupFamily: (data: any) => Promise<void>;
  selectChild: (childId: string) => void;
  
  // Content Management
  ageAppropriateContent: ContentItem[];
  loadingContent: boolean;
  fetchAgeAppropriateContent: (params?: any) => Promise<void>;
  recommendedContent: ContentItem[];
  fetchRecommendedContent: () => Promise<void>;
  
  // Progress Tracking
  trackContentProgress: (contentId: string, progress: number, timeSpent: number) => Promise<void>;
  getChildProgress: (childId: string) => Promise<any>;
  
  // Parent Controls
  restrictContent: (childId: string, contentId: string, reason?: string) => Promise<void>;
  removeRestriction: (restrictionId: string) => Promise<void>;
  parentDashboard: any;
  fetchParentDashboard: () => Promise<void>;
  
  // Islamic School
  enrollInClass: (classId: string, studentId: string) => Promise<void>;
  availableClasses: any[];
  fetchAvailableClasses: (params?: any) => Promise<void>;
  
  // Homework
  homeworkAssignments: any[];
  fetchHomework: (studentId: string) => Promise<void>;
  submitHomework: (data: any) => Promise<void>;
  
  // Learning Paths
  learningPaths: any[];
  fetchLearningPaths: (params?: any) => Promise<void>;
  startLearningPath: (pathId: string) => Promise<void>;
  
  // Settings
  screenTimeLimit: number;
  setScreenTimeLimit: (minutes: number) => void;
  notificationsEnabled: boolean;
  toggleNotifications: (enabled: boolean) => void;
}

// Create context
const EducationContext = createContext<EducationContextType | undefined>(undefined);

// Storage keys
const STORAGE_KEYS = {
  FAMILY_ACCOUNT: '@education:family_account',
  SELECTED_CHILD: '@education:selected_child',
  SCREEN_TIME_LIMIT: '@education:screen_time_limit',
  NOTIFICATIONS: '@education:notifications',
  CONTENT_CACHE: '@education:content_cache',
};

// Provider component
export const AgeBasedEducationProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  
  // State
  const [familyAccount, setFamilyAccount] = useState<FamilyAccount | null>(null);
  const [selectedChild, setSelectedChild] = useState<Child | null>(null);
  const [ageAppropriateContent, setAgeAppropriateContent] = useState<ContentItem[]>([]);
  const [recommendedContent, setRecommendedContent] = useState<ContentItem[]>([]);
  const [loadingContent, setLoadingContent] = useState(false);
  const [parentDashboard, setParentDashboard] = useState<any>(null);
  const [availableClasses, setAvailableClasses] = useState<any[]>([]);
  const [homeworkAssignments, setHomeworkAssignments] = useState<any[]>([]);
  const [learningPaths, setLearningPaths] = useState<any[]>([]);
  const [screenTimeLimit, setScreenTimeLimitState] = useState(60);
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);

  // Load saved data on mount
  useEffect(() => {
    loadSavedData();
  }, []);

  // Auto-fetch content when child is selected
  useEffect(() => {
    if (selectedChild) {
      fetchAgeAppropriateContent();
      fetchRecommendedContent();
    }
  }, [selectedChild]);

  const loadSavedData = async () => {
    try {
      const [savedFamily, savedChild, savedScreenTime, savedNotifications] = await Promise.all([
        AsyncStorage.getItem(STORAGE_KEYS.FAMILY_ACCOUNT),
        AsyncStorage.getItem(STORAGE_KEYS.SELECTED_CHILD),
        AsyncStorage.getItem(STORAGE_KEYS.SCREEN_TIME_LIMIT),
        AsyncStorage.getItem(STORAGE_KEYS.NOTIFICATIONS),
      ]);

      if (savedFamily) {
        setFamilyAccount(JSON.parse(savedFamily));
      }
      if (savedChild) {
        setSelectedChild(JSON.parse(savedChild));
      }
      if (savedScreenTime) {
        setScreenTimeLimitState(parseInt(savedScreenTime));
      }
      if (savedNotifications !== null) {
        setNotificationsEnabled(savedNotifications === 'true');
      }
    } catch (error) {
      console.error('Failed to load saved education data:', error);
    }
  };

  // Family Management
  const setupFamily = async (data: any) => {
    try {
      const result = await educationAPI.setupFamilyAccount(data);
      setFamilyAccount(result.family);
      await AsyncStorage.setItem(STORAGE_KEYS.FAMILY_ACCOUNT, JSON.stringify(result.family));
      
      // Auto-select first child
      if (result.children.length > 0) {
        selectChild(result.children[0].id);
      }
    } catch (error) {
      console.error('Failed to setup family:', error);
      throw error;
    }
  };

  const selectChild = async (childId: string) => {
    const child = familyAccount?.children.find(c => c.id === childId) || null;
    if (child) {
      setSelectedChild(child);
      await AsyncStorage.setItem(STORAGE_KEYS.SELECTED_CHILD, JSON.stringify(child));
    }
  };

  // Content Management
  const fetchAgeAppropriateContent = async (params?: any) => {
    setLoadingContent(true);
    try {
      const response = await educationAPI.getAgeAppropriateContent({
        ...params,
        ageTier: selectedChild?.ageTier || params?.ageTier,
        gradeLevel: selectedChild?.gradeLevel || params?.gradeLevel,
      });
      
      setAgeAppropriateContent(response.content);
      
      // Cache for offline access
      await AsyncStorage.setItem(
        STORAGE_KEYS.CONTENT_CACHE,
        JSON.stringify(response.content)
      );
    } catch (error) {
      console.error('Failed to fetch content:', error);
      // Try to load from cache
      const cached = await AsyncStorage.getItem(STORAGE_KEYS.CONTENT_CACHE);
      if (cached) {
        setAgeAppropriateContent(JSON.parse(cached));
      }
    } finally {
      setLoadingContent(false);
    }
  };

  const fetchRecommendedContent = async () => {
    try {
      const response = await educationAPI.getRecommendedContent(selectedChild?.id);
      setRecommendedContent(response);
    } catch (error) {
      console.error('Failed to fetch recommended content:', error);
    }
  };

  // Progress Tracking
  const trackContentProgress = async (contentId: string, progress: number, timeSpent: number) => {
    try {
      await educationAPI.trackProgress({
        contentId,
        progress,
        timeSpent,
        status: progress >= 100 ? 'COMPLETED' : 'IN_PROGRESS',
      });
      
      // Update local state
      setAgeAppropriateContent(prev =>
        prev.map(item =>
          item.id === contentId
            ? { ...item, progress, status: progress >= 100 ? 'COMPLETED' : 'IN_PROGRESS' }
            : item
        )
      );
    } catch (error) {
      console.error('Failed to track progress:', error);
    }
  };

  const getChildProgress = async (childId: string) => {
    try {
      const analytics = await educationAPI.getChildAnalytics(childId);
      return analytics;
    } catch (error) {
      console.error('Failed to get child progress:', error);
      return null;
    }
  };

  // Parent Controls
  const restrictContent = async (childId: string, contentId: string, reason?: string) => {
    try {
      await educationAPI.restrictContent({ childId, contentId, reason });
      // Refresh content to reflect restrictions
      await fetchAgeAppropriateContent();
    } catch (error) {
      console.error('Failed to restrict content:', error);
      throw error;
    }
  };

  const removeRestriction = async (restrictionId: string) => {
    try {
      await educationAPI.removeRestriction(restrictionId);
      await fetchAgeAppropriateContent();
    } catch (error) {
      console.error('Failed to remove restriction:', error);
      throw error;
    }
  };

  const fetchParentDashboard = async () => {
    try {
      const dashboard = await educationAPI.getParentDashboard();
      setParentDashboard(dashboard);
      return dashboard;
    } catch (error) {
      console.error('Failed to fetch parent dashboard:', error);
    }
  };

  // Islamic School
  const enrollInClass = async (classId: string, studentId: string) => {
    try {
      await educationAPI.enrollInClass({ classId, studentId });
      // Refresh available classes
      await fetchAvailableClasses();
    } catch (error) {
      console.error('Failed to enroll in class:', error);
      throw error;
    }
  };

  const fetchAvailableClasses = async (params?: any) => {
    try {
      const classes = await educationAPI.getAvailableClasses({
        ...params,
        ageTier: selectedChild?.ageTier || params?.ageTier,
      });
      setAvailableClasses(classes);
    } catch (error) {
      console.error('Failed to fetch available classes:', error);
    }
  };

  // Homework
  const fetchHomework = async (studentId: string) => {
    try {
      const homework = await educationAPI.getHomeworkAssignments(studentId);
      setHomeworkAssignments(homework);
    } catch (error) {
      console.error('Failed to fetch homework:', error);
    }
  };

  const submitHomework = async (data: any) => {
    try {
      await educationAPI.submitHomework(data);
      // Refresh homework list
      if (selectedChild) {
        await fetchHomework(selectedChild.id);
      }
    } catch (error) {
      console.error('Failed to submit homework:', error);
      throw error;
    }
  };

  // Learning Paths
  const fetchLearningPaths = async (params?: any) => {
    try {
      const paths = await educationAPI.getLearningPaths({
        ...params,
        ageTier: selectedChild?.ageTier || params?.ageTier,
      });
      setLearningPaths(paths);
    } catch (error) {
      console.error('Failed to fetch learning paths:', error);
    }
  };

  const startLearningPath = async (pathId: string) => {
    try {
      await educationAPI.startLearningPath(pathId);
      // Refresh content
      await fetchAgeAppropriateContent();
    } catch (error) {
      console.error('Failed to start learning path:', error);
      throw error;
    }
  };

  // Settings
  const setScreenTimeLimit = async (minutes: number) => {
    setScreenTimeLimitState(minutes);
    await AsyncStorage.setItem(STORAGE_KEYS.SCREEN_TIME_LIMIT, minutes.toString());
  };

  const toggleNotifications = async (enabled: boolean) => {
    setNotificationsEnabled(enabled);
    await AsyncStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, enabled.toString());
  };

  const value: EducationContextType = {
    // Family Management
    familyAccount,
    selectedChild,
    children: familyAccount?.children || [],
    setupFamily,
    selectChild,
    
    // Content Management
    ageAppropriateContent,
    loadingContent,
    fetchAgeAppropriateContent,
    recommendedContent,
    fetchRecommendedContent,
    
    // Progress Tracking
    trackContentProgress,
    getChildProgress,
    
    // Parent Controls
    restrictContent,
    removeRestriction,
    parentDashboard,
    fetchParentDashboard,
    
    // Islamic School
    enrollInClass,
    availableClasses,
    fetchAvailableClasses,
    
    // Homework
    homeworkAssignments,
    fetchHomework,
    submitHomework,
    
    // Learning Paths
    learningPaths,
    fetchLearningPaths,
    startLearningPath,
    
    // Settings
    screenTimeLimit,
    setScreenTimeLimit,
    notificationsEnabled,
    toggleNotifications,
  };

  return (
    <EducationContext.Provider value={value}>
      {children}
    </EducationContext.Provider>
  );
};

// Custom hook
export const useAgeBasedEducation = () => {
  const context = useContext(EducationContext);
  if (!context) {
    throw new Error('useAgeBasedEducation must be used within AgeBasedEducationProvider');
  }
  return context;
};