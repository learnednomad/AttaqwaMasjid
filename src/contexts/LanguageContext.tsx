import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Localization from 'expo-localization';
import { I18nManager } from 'react-native';
import * as Updates from 'expo-updates';

interface Translations {
  // Common
  common: {
    home: string;
    settings: string;
    profile: string;
    logout: string;
    save: string;
    cancel: string;
    delete: string;
    edit: string;
    search: string;
    loading: string;
    error: string;
    retry: string;
    noData: string;
  };
  // Prayer related
  prayers: {
    title: string;
    fajr: string;
    dhuhr: string;
    asr: string;
    maghrib: string;
    isha: string;
    jumuah: string;
    timeRemaining: string;
    nextPrayer: string;
    qibla: string;
    adhan: string;
    iqama: string;
  };
  // Education
  education: {
    title: string;
    ageGroups: string;
    content: string;
    quiz: string;
    progress: string;
    certificate: string;
    lesson: string;
    course: string;
  };
  // Quran
  quran: {
    title: string;
    surah: string;
    ayah: string;
    juz: string;
    page: string;
    memorization: string;
    recitation: string;
    translation: string;
    tafsir: string;
  };
  // Community
  community: {
    title: string;
    announcements: string;
    events: string;
    donations: string;
    volunteers: string;
    halaqah: string;
    discussions: string;
  };
}

const englishTranslations: Translations = {
  common: {
    home: 'Home',
    settings: 'Settings',
    profile: 'Profile',
    logout: 'Logout',
    save: 'Save',
    cancel: 'Cancel',
    delete: 'Delete',
    edit: 'Edit',
    search: 'Search',
    loading: 'Loading...',
    error: 'Error',
    retry: 'Retry',
    noData: 'No data available',
  },
  prayers: {
    title: 'Prayer Times',
    fajr: 'Fajr',
    dhuhr: 'Dhuhr',
    asr: 'Asr',
    maghrib: 'Maghrib',
    isha: 'Isha',
    jumuah: 'Jumuah',
    timeRemaining: 'Time Remaining',
    nextPrayer: 'Next Prayer',
    qibla: 'Qibla Direction',
    adhan: 'Adhan',
    iqama: 'Iqama',
  },
  education: {
    title: 'Islamic Education',
    ageGroups: 'Age Groups',
    content: 'Content',
    quiz: 'Quiz',
    progress: 'Progress',
    certificate: 'Certificate',
    lesson: 'Lesson',
    course: 'Course',
  },
  quran: {
    title: 'Al-Quran',
    surah: 'Surah',
    ayah: 'Ayah',
    juz: 'Juz',
    page: 'Page',
    memorization: 'Memorization',
    recitation: 'Recitation',
    translation: 'Translation',
    tafsir: 'Tafsir',
  },
  community: {
    title: 'Community',
    announcements: 'Announcements',
    events: 'Events',
    donations: 'Donations',
    volunteers: 'Volunteers',
    halaqah: 'Halaqah',
    discussions: 'Discussions',
  },
};

const arabicTranslations: Translations = {
  common: {
    home: 'الرئيسية',
    settings: 'الإعدادات',
    profile: 'الملف الشخصي',
    logout: 'تسجيل الخروج',
    save: 'حفظ',
    cancel: 'إلغاء',
    delete: 'حذف',
    edit: 'تعديل',
    search: 'بحث',
    loading: 'جاري التحميل...',
    error: 'خطأ',
    retry: 'إعادة المحاولة',
    noData: 'لا توجد بيانات',
  },
  prayers: {
    title: 'أوقات الصلاة',
    fajr: 'الفجر',
    dhuhr: 'الظهر',
    asr: 'العصر',
    maghrib: 'المغرب',
    isha: 'العشاء',
    jumuah: 'الجمعة',
    timeRemaining: 'الوقت المتبقي',
    nextPrayer: 'الصلاة التالية',
    qibla: 'اتجاه القبلة',
    adhan: 'الأذان',
    iqama: 'الإقامة',
  },
  education: {
    title: 'التعليم الإسلامي',
    ageGroups: 'الفئات العمرية',
    content: 'المحتوى',
    quiz: 'اختبار',
    progress: 'التقدم',
    certificate: 'شهادة',
    lesson: 'درس',
    course: 'دورة',
  },
  quran: {
    title: 'القرآن الكريم',
    surah: 'سورة',
    ayah: 'آية',
    juz: 'جزء',
    page: 'صفحة',
    memorization: 'الحفظ',
    recitation: 'التلاوة',
    translation: 'الترجمة',
    tafsir: 'التفسير',
  },
  community: {
    title: 'المجتمع',
    announcements: 'الإعلانات',
    events: 'الفعاليات',
    donations: 'التبرعات',
    volunteers: 'المتطوعون',
    halaqah: 'الحلقة',
    discussions: 'النقاشات',
  },
};

interface LanguageContextType {
  language: 'en' | 'ar';
  isRTL: boolean;
  t: Translations;
  setLanguage: (lang: 'en' | 'ar') => Promise<void>;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<'en' | 'ar'>('en');

  useEffect(() => {
    loadLanguagePreference();
  }, []);

  async function loadLanguagePreference() {
    try {
      // Try to load saved preference
      const saved = await AsyncStorage.getItem('language');
      if (saved && ['en', 'ar'].includes(saved)) {
        await setLanguage(saved as 'en' | 'ar', false);
      } else {
        // Use device locale as default
        const deviceLocale = Localization.locale;
        const isArabic = deviceLocale.startsWith('ar');
        await setLanguage(isArabic ? 'ar' : 'en', false);
      }
    } catch (error) {
      console.error('Error loading language preference:', error);
    }
  }

  async function setLanguage(lang: 'en' | 'ar', reload = true) {
    try {
      setLanguageState(lang);
      await AsyncStorage.setItem('language', lang);

      // Update RTL layout
      const isRTL = lang === 'ar';
      I18nManager.allowRTL(isRTL);
      I18nManager.forceRTL(isRTL);

      // Reload app if RTL setting changed and requested
      if (reload && I18nManager.isRTL !== isRTL) {
        // In production, use Updates.reloadAsync()
        // In development, just log the need to restart
        if (Updates.isAvailable) {
          await Updates.reloadAsync();
        } else {
          console.log('Please restart the app for RTL changes to take effect');
        }
      }
    } catch (error) {
      console.error('Error setting language:', error);
    }
  }

  const translations = language === 'ar' ? arabicTranslations : englishTranslations;

  const value: LanguageContextType = {
    language,
    isRTL: language === 'ar',
    t: translations,
    setLanguage,
  };

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
}