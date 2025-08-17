// Islamic App Types
export interface User {
  id: string;
  email: string;
  name: string;
  role: 'admin' | 'moderator' | 'user' | 'student' | 'teacher' | 'instructor';
  phoneNumber?: string;
  createdAt: string;
  updatedAt: string;
}

export interface PrayerTime {
  name: 'Fajr' | 'Dhuhr' | 'Asr' | 'Maghrib' | 'Isha';
  time: string;
  adhan: string;
  iqamah: string;
}

export interface DailyPrayerTimes {
  date: string;
  hijriDate?: string;
  fajr: string;
  sunrise: string;
  dhuhr: string;
  asr: string;
  maghrib: string;
  isha: string;
  sunset?: string; // Some APIs provide sunset separately
  qibla: number;
  prayers: PrayerTime[]; // Computed from individual times
  // Metadata for offline support and Islamic context
  _metadata?: {
    isOffline: boolean;
    source: 'api' | 'fallback' | 'cache';
    location: string;
    lastUpdated: string;
    accuracy: 'precise' | 'approximate' | 'fallback';
    cacheExpiry?: string;
  };
}

export interface Announcement {
  id: string;
  title: string;
  content: string;
  type: 'general' | 'urgent' | 'event' | 'reminder';
  author: string;
  createdAt: string;
  updatedAt: string;
  priority: 'low' | 'medium' | 'high';
  expiresAt?: string;
  tags: string[];
}

export interface Event {
  id: string;
  title: string;
  description: string;
  startTime: string;
  endTime: string;
  location: string;
  type: 'prayer' | 'lecture' | 'community' | 'fundraiser' | 'youth' | 'sisters';
  speaker?: string;
  registrationRequired: boolean;
  registrationUrl?: string;
  capacity?: number;
  attendees?: number;
  image?: string;
  createdAt: string;
  updatedAt: string;
}

export interface EducationalContent {
  id: string;
  title: string;
  description: string;
  content: string;
  type: 'article' | 'video' | 'audio' | 'quiz';
  category: 'quran' | 'hadith' | 'fiqh' | 'seerah' | 'aqeedah' | 'general';
  ageTier: 'children' | 'youth' | 'adults' | 'all';
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  author: string;
  mediaUrl?: string;
  duration?: number; // in minutes
  quiz?: Quiz;
  tags: string[];
  createdAt: string;
  updatedAt: string;
}

export interface Quiz {
  id: string;
  questions: QuizQuestion[];
  passingScore: number;
  timeLimit?: number; // in minutes
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation?: string;
}

export interface DonationCampaign {
  id: string;
  title: string;
  description: string;
  targetAmount: number;
  currentAmount: number;
  type: 'zakat' | 'sadaqah' | 'masjid' | 'special';
  startDate: string;
  endDate: string;
  image?: string;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Donation {
  id: string;
  userId: string;
  campaignId?: string;
  amount: number;
  type: 'zakat' | 'sadaqah' | 'general';
  anonymous: boolean;
  message?: string;
  paymentMethod: 'card' | 'bank' | 'cash';
  status: 'pending' | 'completed' | 'failed';
  createdAt: string;
}

export interface IslamicCalendarEvent {
  date: string;
  hijriDate: string;
  event: string;
  description?: string;
  type: 'eid' | 'ramadan' | 'hajj' | 'special';
}

export interface QiblaInfo {
  direction: number; // degrees from north
  distance: number; // km to Makkah
}

export interface UserProgress {
  userId: string;
  contentId: string;
  progress: number; // 0-100
  completed: boolean;
  quizScore?: number;
  lastAccessed: string;
  timeSpent: number; // in minutes
}

export interface NotificationPreferences {
  userId: string;
  prayerReminders: boolean;
  eventReminders: boolean;
  announcements: boolean;
  educationalContent: boolean;
  donations: boolean;
  reminderMinutesBefore: number;
}
