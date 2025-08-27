import { apiClient } from '../common/client';
import { z } from 'zod';

// Validation schemas for type safety
const AgeTierEnum = z.enum([
  'PRESCHOOL',
  'ELEMENTARY', 
  'MIDDLE_SCHOOL',
  'HIGH_SCHOOL',
  'COLLEGE',
  'ADULTS',
  'SENIORS',
  'ALL_AGES'
]);

const ContentTypeEnum = z.enum([
  'LESSON',
  'QUIZ',
  'VIDEO',
  'AUDIO',
  'READING',
  'INTERACTIVE'
]);

const SubjectEnum = z.enum([
  'QURAN',
  'HADITH',
  'FIQH',
  'AQIDAH',
  'SEERAH',
  'ISLAMIC_HISTORY',
  'ARABIC_LANGUAGE',
  'DUA_DHIKR',
  'ISLAMIC_ETIQUETTE',
  'WORSHIP'
]);

const DifficultyEnum = z.enum([
  'BEGINNER',
  'INTERMEDIATE',
  'ADVANCED',
  'SCHOLAR'
]);

// Response schemas
const AgeAppropriateContentSchema = z.object({
  content: z.array(z.object({
    id: z.string(),
    title: z.string(),
    description: z.string(),
    contentType: ContentTypeEnum,
    subject: SubjectEnum,
    ageTier: AgeTierEnum,
    difficultyLevel: DifficultyEnum,
    estimatedDuration: z.number(),
    thumbnailUrl: z.string().nullable(),
    progress: z.number(),
    status: z.enum(['NOT_STARTED', 'IN_PROGRESS', 'COMPLETED']),
    isAgeAppropriate: z.boolean(),
    hasParentalGuidance: z.boolean(),
    languageOptions: z.object({
      hasEnglish: z.boolean(),
      hasArabic: z.boolean(),
      hasTransliteration: z.boolean()
    }),
    rating: z.number().nullable(),
    viewCount: z.number(),
    culturalContext: z.string().optional(),
    lastAccessed: z.string().nullable()
  })),
  userProfile: z.object({
    age: z.number().nullable(),
    ageTier: AgeTierEnum,
    gradeLevel: z.string().nullable(),
    preferredLanguage: z.string()
  }),
  pagination: z.object({
    limit: z.number(),
    offset: z.number(),
    hasMore: z.boolean()
  })
});

const FamilySetupSchema = z.object({
  family: z.object({
    id: z.string(),
    familyName: z.string(),
    primaryParentId: z.string(),
    secondaryParentId: z.string().nullable()
  }),
  children: z.array(z.object({
    id: z.string(),
    name: z.string(),
    ageTier: AgeTierEnum,
    gradeLevel: z.string()
  }))
});

const ParentDashboardSchema = z.object({
  familyName: z.string(),
  children: z.array(z.object({
    id: z.string(),
    name: z.string(),
    ageTier: AgeTierEnum,
    gradeLevel: z.string().nullable(),
    recentActivity: z.array(z.object({
      contentTitle: z.string(),
      subject: SubjectEnum,
      progress: z.number(),
      lastAccessed: z.string(),
      timeSpent: z.number()
    })),
    recentQuizzes: z.array(z.object({
      quizTitle: z.string(),
      score: z.number(),
      isPassed: z.boolean(),
      completedAt: z.string().nullable()
    })),
    achievements: z.array(z.object({
      title: z.string(),
      description: z.string(),
      earnedAt: z.string(),
      points: z.number()
    })),
    stats: z.object({
      totalContentCompleted: z.number(),
      averageQuizScore: z.number(),
      totalTimeSpent: z.number(),
      currentStreak: z.number()
    })
  }))
});

// API service class
export class EducationAgeFilteringAPI {
  private baseUrl = '/api/education';

  /**
   * Get age-appropriate content for the current user
   */
  async getAgeAppropriateContent(params?: {
    ageTier?: string;
    minAge?: number;
    maxAge?: number;
    gradeLevel?: string;
    subject?: string;
    difficulty?: string;
    contentType?: string;
    language?: 'en' | 'ar' | 'bilingual';
    limit?: number;
    offset?: number;
  }) {
    try {
      const response = await apiClient.get(`${this.baseUrl}/content/age-appropriate`, {
        params: {
          ...params,
          limit: params?.limit || 20,
          offset: params?.offset || 0,
          language: params?.language || 'en'
        }
      });
      
      return AgeAppropriateContentSchema.parse(response.data);
    } catch (error) {
      console.error('Failed to fetch age-appropriate content:', error);
      throw error;
    }
  }

  /**
   * Setup family account with children
   */
  async setupFamilyAccount(data: {
    familyName: string;
    spouseEmail?: string;
    children: Array<{
      name: string;
      email?: string;
      birthDate: string;
      gradeLevel: string;
    }>;
  }) {
    try {
      const response = await apiClient.post(`${this.baseUrl}/family/setup`, data);
      return FamilySetupSchema.parse(response.data);
    } catch (error) {
      console.error('Failed to setup family account:', error);
      throw error;
    }
  }

  /**
   * Get parent dashboard with children's progress
   */
  async getParentDashboard() {
    try {
      const response = await apiClient.get(`${this.baseUrl}/parent/dashboard`);
      return ParentDashboardSchema.parse(response.data);
    } catch (error) {
      console.error('Failed to fetch parent dashboard:', error);
      throw error;
    }
  }

  /**
   * Restrict content for a child
   */
  async restrictContent(data: {
    childId: string;
    contentId: string;
    reason?: string;
  }) {
    try {
      const response = await apiClient.post(`${this.baseUrl}/parent/restrict-content`, data);
      return response.data;
    } catch (error) {
      console.error('Failed to restrict content:', error);
      throw error;
    }
  }

  /**
   * Remove content restriction
   */
  async removeRestriction(restrictionId: string) {
    try {
      const response = await apiClient.delete(`${this.baseUrl}/parent/restrictions/${restrictionId}`);
      return response.data;
    } catch (error) {
      console.error('Failed to remove restriction:', error);
      throw error;
    }
  }

  /**
   * Get child's learning analytics
   */
  async getChildAnalytics(childId: string, dateRange?: {
    startDate: string;
    endDate: string;
  }) {
    try {
      const response = await apiClient.get(`${this.baseUrl}/parent/analytics/${childId}`, {
        params: dateRange
      });
      return response.data;
    } catch (error) {
      console.error('Failed to fetch child analytics:', error);
      throw error;
    }
  }

  /**
   * Enroll child in weekend Islamic school class
   */
  async enrollInClass(data: {
    classId: string;
    studentId: string;
  }) {
    try {
      const response = await apiClient.post(`${this.baseUrl}/classes/enroll`, data);
      return response.data;
    } catch (error) {
      console.error('Failed to enroll in class:', error);
      throw error;
    }
  }

  /**
   * Get available Islamic school classes
   */
  async getAvailableClasses(params?: {
    ageTier?: string;
    dayOfWeek?: 'Saturday' | 'Sunday';
    semester?: string;
  }) {
    try {
      const response = await apiClient.get(`${this.baseUrl}/classes/available`, {
        params
      });
      return response.data;
    } catch (error) {
      console.error('Failed to fetch available classes:', error);
      throw error;
    }
  }

  /**
   * Get homework assignments for a student
   */
  async getHomeworkAssignments(studentId: string) {
    try {
      const response = await apiClient.get(`${this.baseUrl}/homework/${studentId}`);
      return response.data;
    } catch (error) {
      console.error('Failed to fetch homework assignments:', error);
      throw error;
    }
  }

  /**
   * Submit homework
   */
  async submitHomework(data: {
    assignmentId: string;
    studentId: string;
    submissionText?: string;
    submissionUrl?: string;
  }) {
    try {
      const response = await apiClient.post(`${this.baseUrl}/homework/submit`, data);
      return response.data;
    } catch (error) {
      console.error('Failed to submit homework:', error);
      throw error;
    }
  }

  /**
   * Get recommended content based on child's progress and interests
   */
  async getRecommendedContent(childId?: string) {
    try {
      const response = await apiClient.get(`${this.baseUrl}/content/recommended`, {
        params: { childId }
      });
      return response.data;
    } catch (error) {
      console.error('Failed to fetch recommended content:', error);
      throw error;
    }
  }

  /**
   * Track content view/completion
   */
  async trackProgress(data: {
    contentId: string;
    progress: number;
    timeSpent: number;
    status: 'IN_PROGRESS' | 'COMPLETED';
  }) {
    try {
      const response = await apiClient.post(`${this.baseUrl}/progress/track`, data);
      return response.data;
    } catch (error) {
      console.error('Failed to track progress:', error);
      throw error;
    }
  }

  /**
   * Get learning path suggestions based on age and level
   */
  async getLearningPaths(params?: {
    ageTier?: string;
    subject?: string;
    difficulty?: string;
  }) {
    try {
      const response = await apiClient.get(`${this.baseUrl}/learning-paths`, {
        params
      });
      return response.data;
    } catch (error) {
      console.error('Failed to fetch learning paths:', error);
      throw error;
    }
  }

  /**
   * Start a learning path
   */
  async startLearningPath(pathId: string) {
    try {
      const response = await apiClient.post(`${this.baseUrl}/learning-paths/${pathId}/start`);
      return response.data;
    } catch (error) {
      console.error('Failed to start learning path:', error);
      throw error;
    }
  }
}

// Export singleton instance
export const educationAPI = new EducationAgeFilteringAPI();