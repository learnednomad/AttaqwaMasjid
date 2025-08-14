import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, View } from 'react-native';

import { Text } from '@/components/ui';
import { getIslamicPatienceMessage } from '@/lib/islamic-error-messages';

interface IslamicLoadingProps {
  type?: 'prayer' | 'education' | 'community' | 'donations' | 'general';
  size?: 'small' | 'large';
  showPatienceMessage?: boolean;
  customMessage?: string;
}

const LOADING_MESSAGES = {
  prayer: {
    ar: 'جاري تحضير مواقيت الصلاة... بإذن الله',
    en: "Preparing prayer times... with Allah's permission",
  },
  education: {
    ar: 'جاري تحميل المحتوى الإسلامي... نسأل الله البركة',
    en: "Loading Islamic content... seeking Allah's blessing",
  },
  community: {
    ar: 'جاري تحميل أنشطة المجتمع... في أمان الله',
    en: "Loading community activities... In Allah's care",
  },
  donations: {
    ar: 'جاري معالجة الصدقة... تقبل الله منكم',
    en: 'Processing your sadaqah... May Allah accept it',
  },
  general: {
    ar: 'جاري التحميل... بإذن الله',
    en: "Loading... with Allah's permission",
  },
};

const LOADING_ICONS = {
  prayer: 'time-outline',
  education: 'book-outline',
  community: 'people-outline',
  donations: 'heart-outline',
  general: 'hourglass-outline',
} as const;

export const IslamicLoading: React.FC<IslamicLoadingProps> = ({
  type = 'general',
  size = 'large',
  showPatienceMessage = false,
  customMessage,
}) => {
  const [patienceMessage, setPatienceMessage] = useState<string>('');
  const { i18n } = useTranslation();
  const currentLanguage = i18n.language as 'ar' | 'en';

  useEffect(() => {
    if (showPatienceMessage) {
      // Show patience message after 3 seconds of loading
      const timer = setTimeout(() => {
        setPatienceMessage(getIslamicPatienceMessage(currentLanguage));
      }, 3000);

      return () => clearTimeout(timer);
    }
  }, [showPatienceMessage, currentLanguage]);

  const message = customMessage || LOADING_MESSAGES[type][currentLanguage];
  const iconName = LOADING_ICONS[type];
  const isSmall = size === 'small';

  return (
    <View
      className={`items-center justify-center ${isSmall ? 'py-4' : 'py-8'}`}
    >
      {/* Icon and Spinner */}
      <View className="relative mb-4 items-center justify-center">
        <ActivityIndicator
          size={isSmall ? 'small' : 'large'}
          color="#238548"
          className="absolute"
        />
        <View
          className={`rounded-full bg-primary-50 ${isSmall ? 'p-3' : 'p-4'}`}
        >
          <Ionicons name={iconName} size={isSmall ? 24 : 32} color="#238548" />
        </View>
      </View>

      {/* Loading Message */}
      <Text
        className={`text-center text-charcoal-700 ${isSmall ? 'text-sm' : 'text-base'}`}
      >
        {message}
      </Text>

      {/* Patience Message (appears after 3 seconds) */}
      {patienceMessage && (
        <View className="bg-islamic-gold-50 mt-3 rounded-lg px-4 py-2">
          <Text
            className={`text-islamic-gold-700 text-center ${isSmall ? 'text-xs' : 'text-sm'} italic`}
          >
            {patienceMessage}
          </Text>
        </View>
      )}
    </View>
  );
};

/**
 * Compact loading component for use in cards or small spaces
 */
export const IslamicLoadingInline: React.FC<{
  type?: 'prayer' | 'education' | 'community' | 'donations' | 'general';
  message?: string;
}> = ({ type = 'general', message }) => {
  const { i18n } = useTranslation();
  const currentLanguage = i18n.language as 'ar' | 'en';
  const loadingMessage = message || LOADING_MESSAGES[type][currentLanguage];

  return (
    <View className="flex-row items-center justify-center py-2">
      <ActivityIndicator size="small" color="#238548" />
      <Text className="ml-2 text-sm text-charcoal-600">{loadingMessage}</Text>
    </View>
  );
};

/**
 * Prayer time specific loading with Islamic elements
 */
export const PrayerTimeLoading: React.FC = () => {
  return (
    <View className="mx-4 my-2 rounded-xl bg-primary-50 p-6">
      <View className="mb-4 flex-row items-center justify-center">
        <View className="mr-3 rounded-full bg-primary-100 p-3">
          <Ionicons name="time-outline" size={24} color="#238548" />
        </View>
        <Text className="font-medium text-primary-700">
          Calculating precise prayer times...
        </Text>
      </View>

      <View className="space-y-3">
        {['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'].map((prayer) => (
          <View key={prayer} className="flex-row items-center justify-between">
            <View className="flex-1">
              <View className="mb-1 h-4 animate-pulse rounded bg-primary-200" />
              <View className="h-3 w-20 animate-pulse rounded bg-primary-100" />
            </View>
            <View className="h-6 w-16 animate-pulse rounded bg-primary-200" />
          </View>
        ))}
      </View>

      <Text className="mt-4 text-center text-xs italic text-primary-600">
        In Sha Allah, times will be ready shortly
      </Text>
    </View>
  );
};
