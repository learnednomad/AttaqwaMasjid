/**
 * Islamic Context-Aware Error Messages
 * Provides culturally appropriate error messages for the Islamic community
 */

export interface IslamicErrorMessage {
  title: string;
  description: string;
  action?: string;
  icon?: string;
}

export interface IslamicErrorMessages {
  ar: IslamicErrorMessage;
  en: IslamicErrorMessage;
}

export const ISLAMIC_ERROR_MESSAGES = {
  // Network connectivity issues
  network: {
    ar: {
      title: 'مشكلة في الاتصال',
      description: 'سنعاود المحاولة إن شاء الله. يرجى التحقق من اتصال الإنترنت',
      action: 'حاول مرة أخرى، إن شاء الله',
      icon: 'wifi-outline',
    },
    en: {
      title: 'Connection Issue',
      description:
        "We'll keep trying to connect, In Sha Allah. Please check your internet connection",
      action: 'Try Again, In Sha Allah',
      icon: 'wifi-outline',
    },
  },

  // Prayer times specific errors
  prayerTimes: {
    ar: {
      title: 'مواقيت الصلاة غير متاحة مؤقتاً',
      description:
        'نستخدم الأوقات المحفوظة مسبقاً. سيتم تحديث المواقيت عند توفر الاتصال',
      action: 'تحديث المواقيت',
      icon: 'time-outline',
    },
    en: {
      title: 'Prayer Times Temporarily Unavailable',
      description:
        'Using cached prayer times. Times will update when connection is restored',
      action: 'Update Prayer Times',
      icon: 'time-outline',
    },
  },

  // Educational content errors
  education: {
    ar: {
      title: 'المحتوى الإسلامي غير متاح',
      description:
        'جاري تحديث المحتوى التعليمي، سنحاول مرة أخرى قريباً إن شاء الله',
      action: 'إعادة تحميل المحتوى',
      icon: 'book-outline',
    },
    en: {
      title: 'Islamic Content Temporarily Unavailable',
      description:
        "Educational content is being updated. We'll try again shortly, In Sha Allah",
      action: 'Reload Content',
      icon: 'book-outline',
    },
  },

  // Qibla direction errors
  qibla: {
    ar: {
      title: 'لا يمكن تحديد اتجاه القبلة',
      description:
        'يرجى السماح للتطبيق بالوصول للموقع أو استخدم البوصلة متجهة نحو الشمال الشرقي (٥٨° من تورونتو)',
      action: 'إعادة المحاولة',
      icon: 'compass-outline',
    },
    en: {
      title: 'Cannot Determine Qibla Direction',
      description:
        'Please allow location access or use a compass facing northeast (58° from Toronto)',
      action: 'Try Again',
      icon: 'compass-outline',
    },
  },

  // Quran content errors
  quran: {
    ar: {
      title: 'محتوى القرآن غير متاح مؤقتاً',
      description:
        'يرجى استخدام المصحف الورقي في هذا الوقت. سنعمل على حل المشكلة قريباً إن شاء الله',
      action: 'إعادة المحاولة',
      icon: 'book',
    },
    en: {
      title: 'Quran Content Temporarily Unavailable',
      description:
        "Please use your physical Mushaf for now. We'll resolve this shortly, In Sha Allah",
      action: 'Try Again',
      icon: 'book',
    },
  },

  // Community features errors
  community: {
    ar: {
      title: 'خدمات المجتمع غير متاحة',
      description:
        'لا يمكن تحميل المنشورات والإعلانات حالياً. يرجى المحاولة لاحقاً',
      action: 'تحديث',
      icon: 'people-outline',
    },
    en: {
      title: 'Community Features Unavailable',
      description:
        'Cannot load posts and announcements right now. Please try again later',
      action: 'Refresh',
      icon: 'people-outline',
    },
  },

  // Donation/Zakat errors
  donations: {
    ar: {
      title: 'خدمة التبرعات غير متاحة',
      description:
        'لا يمكن معالجة التبرع حالياً. نعتذر عن أي إزعاج، جزاكم الله خيراً',
      action: 'المحاولة لاحقاً',
      icon: 'heart-outline',
    },
    en: {
      title: 'Donation Service Unavailable',
      description:
        'Cannot process donation at this time. Sorry for the inconvenience, Jazakum Allah Khair',
      action: 'Try Later',
      icon: 'heart-outline',
    },
  },

  // General loading messages
  loading: {
    ar: {
      title: 'جاري التحميل...',
      description: 'بإذن الله، نحمل المحتوى الآن',
      icon: 'hourglass-outline',
    },
    en: {
      title: 'Loading...',
      description: "Preparing content with Allah's permission",
      icon: 'hourglass-outline',
    },
  },

  // Location permission errors
  location: {
    ar: {
      title: 'صلاحيات الموقع مطلوبة',
      description:
        'نحتاج للوصول لموقعك لتحديد مواقيت الصلاة الدقيقة واتجاه القبلة',
      action: 'السماح بالوصول للموقع',
      icon: 'location-outline',
    },
    en: {
      title: 'Location Permission Required',
      description:
        'We need location access to provide accurate prayer times and Qibla direction',
      action: 'Allow Location Access',
      icon: 'location-outline',
    },
  },
} as const;

export type IslamicErrorType = keyof typeof ISLAMIC_ERROR_MESSAGES;

/**
 * Get Islamic context-aware error message
 * @param errorType Type of error
 * @param language User's preferred language
 * @returns Culturally appropriate error message
 */
export const getIslamicErrorMessage = (
  errorType: IslamicErrorType,
  language: 'ar' | 'en' = 'en'
): IslamicErrorMessage => {
  return ISLAMIC_ERROR_MESSAGES[errorType][language];
};

/**
 * Islamic patience and encouragement messages for long loading times
 */
export const ISLAMIC_PATIENCE_MESSAGES = {
  ar: [
    'الصبر مفتاح الفرج',
    'وبشر الصابرين',
    'إن مع العسر يسراً',
    'استعينوا بالصبر والصلاة',
  ],
  en: [
    'Patience is the key to relief',
    'And give good tidings to the patient',
    'With hardship comes ease',
    'Seek help through patience and prayer',
  ],
};

/**
 * Get random patience message for long loading states
 */
export const getIslamicPatienceMessage = (
  language: 'ar' | 'en' = 'en'
): string => {
  const messages = ISLAMIC_PATIENCE_MESSAGES[language];
  return messages[Math.floor(Math.random() * messages.length)];
};
