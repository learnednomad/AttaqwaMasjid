import React, { createContext, useContext, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { AppState, type AppStateStatus } from 'react-native';

import { useNetworkStatus } from '@/lib/hooks/use-network-status';
import {
  getIslamicErrorMessage,
  getIslamicPatienceMessage,
  type IslamicErrorType,
} from '@/lib/islamic-error-messages';

interface IslamicContextValue {
  // Islamic Calendar
  islamicDate: string;
  isRamadan: boolean;
  isHajjSeason: boolean;

  // Prayer Times Context
  nextPrayerName: string | null;
  timeUntilNextPrayer: string | null;
  isCurrentlyPrayerTime: boolean;

  // App State
  isOffline: boolean;
  islamicGreeting: string;
  currentLanguage: 'ar' | 'en';

  // Helper Functions
  getIslamicError: (type: IslamicErrorType) => string;
  getPatienceMessage: () => string;
  showIslamicSuccess: (message: string) => void;

  // Islamic Features
  shouldShowPrayerReminder: boolean;
  qiblaDirection: number | null;
}

const IslamicContext = createContext<IslamicContextValue | undefined>(
  undefined
);

interface IslamicContextProviderProps {
  children: React.ReactNode;
}

/**
 * Islamic Context Provider
 * Manages app-wide Islamic features and cultural considerations
 */
export const IslamicContextProvider: React.FC<IslamicContextProviderProps> = ({
  children,
}) => {
  const { i18n } = useTranslation();
  const { isOffline } = useNetworkStatus();
  const [_appState, _setAppState] = useState<AppStateStatus>(
    AppState.currentState
  );

  // Islamic Calendar State
  const [islamicDate, setIslamicDate] = useState<string>('');
  const [isRamadan, setIsRamadan] = useState<boolean>(false);
  const [isHajjSeason, setIsHajjSeason] = useState<boolean>(false);

  // Prayer State
  const [nextPrayerName, _setNextPrayerName] = useState<string | null>(null);
  const [timeUntilNextPrayer, _setTimeUntilNextPrayer] = useState<
    string | null
  >(null);
  const [isCurrentlyPrayerTime, _setIsCurrentlyPrayerTime] =
    useState<boolean>(false);
  const [qiblaDirection, _setQiblaDirection] = useState<number | null>(58.5); // Default for Toronto

  const currentLanguage = (i18n.language as 'ar' | 'en') || 'en';

  // Islamic Date Calculation
  useEffect(() => {
    const calculateIslamicDate = () => {
      const now = new Date();
      // Simple Islamic date calculation (can be enhanced with proper Hijri library)
      const islamicYear = 1445; // Current approximate Islamic year
      const islamicMonth = Math.floor((now.getMonth() + 1) * 0.97) + 1; // Approximate
      const islamicDay = Math.floor(now.getDate() * 0.97) + 1; // Approximate

      const months = [
        'Muharram',
        'Safar',
        'Rabi al-Awwal',
        'Rabi al-Thani',
        'Jumada al-Awwal',
        'Jumada al-Thani',
        'Rajab',
        'Shaban',
        'Ramadan',
        'Shawwal',
        'Dhul Qadah',
        'Dhul Hijjah',
      ];

      setIslamicDate(
        `${islamicDay} ${months[islamicMonth - 1]} ${islamicYear}`
      );
      setIsRamadan(islamicMonth === 9); // Ramadan is the 9th month
      setIsHajjSeason(islamicMonth === 12); // Dhul Hijjah is the 12th month
    };

    calculateIslamicDate();
    const interval = setInterval(calculateIslamicDate, 24 * 60 * 60 * 1000); // Update daily

    return () => clearInterval(interval);
  }, []);

  // App State Monitoring
  useEffect(() => {
    const handleAppStateChange = (nextAppState: AppStateStatus) => {
      _setAppState(nextAppState);
    };

    const subscription = AppState.addEventListener(
      'change',
      handleAppStateChange
    );
    return () => subscription?.remove();
  }, []);

  // Islamic Greeting based on time and language
  const islamicGreeting = React.useMemo(() => {
    const hour = new Date().getHours();

    if (currentLanguage === 'ar') {
      if (hour < 12) return 'صباح الخير';
      if (hour < 18) return 'مساء الخير';
      return 'السلام عليكم';
    } else {
      if (hour < 12) return 'Assalamu Alaikum - Good Morning';
      if (hour < 18) return 'Assalamu Alaikum - Good Afternoon';
      return 'Assalamu Alaikum - Good Evening';
    }
  }, [currentLanguage]);

  // Helper Functions
  const getIslamicError = (type: IslamicErrorType): string => {
    return getIslamicErrorMessage(type, currentLanguage).description;
  };

  const getPatienceMessage = (): string => {
    return getIslamicPatienceMessage(currentLanguage);
  };

  const showIslamicSuccess = (message: string) => {
    // TODO: Integrate with a toast/notification system
    console.log(`Islamic Success: ${message} - Alhamdulillah`);
  };

  // Prayer Reminder Logic
  const shouldShowPrayerReminder = React.useMemo(() => {
    const now = new Date();
    const currentHour = now.getHours();
    const currentMinute = now.getMinutes();

    // Show reminders 10 minutes before prayer times (simplified logic)
    const reminderTimes = [
      { hour: 4, minute: 41 }, // 10 min before Fajr (4:51)
      { hour: 13, minute: 12 }, // 10 min before Dhuhr (13:22)
      { hour: 17, minute: 6 }, // 10 min before Asr (17:16)
      { hour: 20, minute: 13 }, // 10 min before Maghrib (20:23)
      { hour: 21, minute: 42 }, // 10 min before Isha (21:52)
    ];

    return reminderTimes.some(
      (time) => currentHour === time.hour && currentMinute === time.minute
    );
  }, []);

  const value: IslamicContextValue = {
    // Islamic Calendar
    islamicDate,
    isRamadan,
    isHajjSeason,

    // Prayer Times Context
    nextPrayerName,
    timeUntilNextPrayer,
    isCurrentlyPrayerTime,

    // App State
    isOffline,
    islamicGreeting,
    currentLanguage,

    // Helper Functions
    getIslamicError,
    getPatienceMessage,
    showIslamicSuccess,

    // Islamic Features
    shouldShowPrayerReminder,
    qiblaDirection,
  };

  return (
    <IslamicContext.Provider value={value}>{children}</IslamicContext.Provider>
  );
};

/**
 * Hook to use Islamic Context
 */
export const useIslamicContext = () => {
  const context = useContext(IslamicContext);
  if (context === undefined) {
    throw new Error(
      'useIslamicContext must be used within an IslamicContextProvider'
    );
  }
  return context;
};

/**
 * Hook for Islamic greetings and culturally appropriate messaging
 */
export const useIslamicMessaging = () => {
  const {
    islamicGreeting,
    currentLanguage,
    getIslamicError,
    getPatienceMessage,
  } = useIslamicContext();

  return {
    greeting: islamicGreeting,
    language: currentLanguage,
    getErrorMessage: getIslamicError,
    getPatienceMessage,
    getSuccessMessage: (action: string) => {
      const messages = {
        ar: `${action} بنجاح - الحمد لله`,
        en: `${action} successfully - Alhamdulillah`,
      };
      return messages[currentLanguage];
    },
    getLoadingMessage: (action: string) => {
      const messages = {
        ar: `جاري ${action}... بإذن الله`,
        en: `${action}... with Allah's permission`,
      };
      return messages[currentLanguage];
    },
  };
};
