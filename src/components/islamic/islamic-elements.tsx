import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Text, View } from 'react-native';

// Bismillah component for starting content
export const Bismillah: React.FC<{
  size?: 'small' | 'medium' | 'large';
  showTranslation?: boolean;
  className?: string;
}> = ({ size = 'medium', showTranslation = false, className = '' }) => {
  const sizeClasses = {
    small: 'text-lg',
    medium: 'text-xl',
    large: 'text-2xl',
  };

  return (
    <View className={`items-center py-4 ${className}`}>
      <Text
        className={`font-arabic text-islamic-green-700 ${sizeClasses[size]} text-center`}
        style={{ fontFamily: 'Amiri' }}
      >
        بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
      </Text>
      {showTranslation && (
        <Text className="mt-2 text-center text-sm italic text-charcoal-600">
          In the name of Allah, the Most Gracious, the Most Merciful
        </Text>
      )}
    </View>
  );
};

// Islamic calendar date display
export const IslamicDate: React.FC<{
  gregorianDate: Date;
  showGregorian?: boolean;
  className?: string;
}> = ({ gregorianDate, showGregorian = true, className = '' }) => {
  // Simple Hijri date calculation (approximate)
  const getHijriDate = (gregorianDate: Date): string => {
    const hijriEpoch = new Date('622-07-16'); // Start of Islamic calendar
    const daysDiff = Math.floor(
      (gregorianDate.getTime() - hijriEpoch.getTime()) / (1000 * 60 * 60 * 24)
    );
    const hijriYear = Math.floor(daysDiff / 354.367) + 1; // Average Hijri year
    const remainingDays = Math.floor(daysDiff % 354.367);
    const hijriMonth = Math.floor(remainingDays / 29.53) + 1; // Average month
    const hijriDay = Math.floor(remainingDays % 29.53) + 1;

    const months = [
      'Muharram',
      'Safar',
      "Rabi' al-awwal",
      "Rabi' al-thani",
      'Jumada al-awwal',
      'Jumada al-thani',
      'Rajab',
      "Sha'ban",
      'Ramadan',
      'Shawwal',
      "Dhu al-Qi'dah",
      'Dhu al-Hijjah',
    ];

    return `${hijriDay} ${months[hijriMonth - 1] || 'Muharram'} ${hijriYear} AH`;
  };

  const hijriDate = getHijriDate(gregorianDate);
  const gregorianFormatted = gregorianDate.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <View className={`${className}`}>
      <Text className="text-islamic-green-700 text-sm font-medium">
        {hijriDate}
      </Text>
      {showGregorian && (
        <Text className="mt-1 text-xs text-charcoal-500">
          {gregorianFormatted}
        </Text>
      )}
    </View>
  );
};

// Islamic decorative separator
export const IslamicSeparator: React.FC<{
  type?: 'simple' | 'ornate';
  className?: string;
}> = ({ type = 'simple', className = '' }) => {
  return (
    <View className={`items-center py-4 ${className}`}>
      {type === 'simple' ? (
        <View className="flex-row items-center">
          <View className="bg-islamic-green-200 h-px flex-1" />
          <View className="mx-4">
            <Ionicons name="star" size={16} color="#059669" />
          </View>
          <View className="bg-islamic-green-200 h-px flex-1" />
        </View>
      ) : (
        <View className="flex-row items-center">
          <View className="bg-islamic-green-200 h-px flex-1" />
          <View className="mx-4 flex-row items-center">
            <Ionicons name="star" size={12} color="#059669" />
            <View className="mx-2">
              <Text
                className="text-islamic-green-600 text-lg"
                style={{ fontFamily: 'Amiri' }}
              >
                ۞
              </Text>
            </View>
            <Ionicons name="star" size={12} color="#059669" />
          </View>
          <View className="bg-islamic-green-200 h-px flex-1" />
        </View>
      )}
    </View>
  );
};

// Dua (supplication) component
export const Dua: React.FC<{
  arabic: string;
  transliteration?: string;
  translation: string;
  reference?: string;
  className?: string;
}> = ({ arabic, transliteration, translation, reference, className = '' }) => {
  return (
    <View className={`bg-islamic-green-50 rounded-xl p-4 ${className}`}>
      <View className="mb-3 items-center">
        <Ionicons name="heart" size={20} color="#059669" />
        <Text className="text-islamic-green-700 mt-1 text-sm font-medium">
          Dua
        </Text>
      </View>

      <Text
        className="text-islamic-green-800 mb-3 text-center text-lg"
        style={{ fontFamily: 'Amiri', lineHeight: 32 }}
      >
        {arabic}
      </Text>

      {transliteration && (
        <Text className="mb-2 text-center text-sm italic text-charcoal-600">
          {transliteration}
        </Text>
      )}

      <Text className="text-center text-sm text-charcoal-700">
        {translation}
      </Text>

      {reference && (
        <Text className="mt-2 text-center text-xs text-charcoal-500">
          {reference}
        </Text>
      )}
    </View>
  );
};

// Prayer reminder component
export const PrayerReminder: React.FC<{
  nextPrayer: string;
  timeUntil: string;
  className?: string;
}> = ({ nextPrayer, timeUntil, className = '' }) => {
  return (
    <View
      className={`from-islamic-green-500 to-islamic-green-600 rounded-xl bg-gradient-to-r p-4 ${className}`}
    >
      <View className="flex-row items-center justify-between">
        <View className="flex-row items-center">
          <Ionicons name="time" size={20} color="white" />
          <Text className="ml-2 font-medium text-white">
            Next Prayer: {nextPrayer}
          </Text>
        </View>
        <Text className="text-sm text-white/90">in {timeUntil}</Text>
      </View>
    </View>
  );
};

// Islamic knowledge badge
export const KnowledgeBadge: React.FC<{
  category: 'quran' | 'hadith' | 'fiqh' | 'seerah' | 'aqeedah' | 'general';
  className?: string;
}> = ({ category, className = '' }) => {
  const badges = {
    quran: {
      icon: 'book',
      color: 'bg-green-100 text-green-700',
      label: 'Quran',
    },
    hadith: {
      icon: 'library',
      color: 'bg-amber-100 text-amber-700',
      label: 'Hadith',
    },
    fiqh: { icon: 'scale', color: 'bg-blue-100 text-blue-700', label: 'Fiqh' },
    seerah: {
      icon: 'person',
      color: 'bg-purple-100 text-purple-700',
      label: 'Seerah',
    },
    aqeedah: {
      icon: 'heart',
      color: 'bg-pink-100 text-pink-700',
      label: 'Aqeedah',
    },
    general: {
      icon: 'bulb',
      color: 'bg-orange-100 text-orange-700',
      label: 'General',
    },
  };

  const badge = badges[category];

  return (
    <View
      className={`flex-row items-center rounded-full px-3 py-1 ${badge.color} ${className}`}
    >
      <Ionicons name={badge.icon as any} size={14} color="currentColor" />
      <Text className="ml-1 text-xs font-medium">{badge.label}</Text>
    </View>
  );
};

// Completion celebration with Islamic elements
export const IslamicCompletion: React.FC<{
  message: string;
  showDua?: boolean;
  className?: string;
}> = ({ message, showDua = true, className = '' }) => {
  return (
    <View
      className={`bg-islamic-green-50 items-center rounded-xl p-6 ${className}`}
    >
      <View className="bg-islamic-green-100 mb-4 rounded-full p-4">
        <Ionicons name="checkmark-circle" size={48} color="#059669" />
      </View>

      <Text className="text-islamic-green-800 mb-2 text-center text-lg font-bold">
        Alhamdulillah!
      </Text>

      <Text className="mb-4 text-center text-sm text-charcoal-700">
        {message}
      </Text>

      {showDua && (
        <Text
          className="text-islamic-green-700 mb-2 text-center"
          style={{ fontFamily: 'Amiri' }}
        >
          رَبِّ زِدْنِي عِلْمًا
        </Text>
      )}

      <Text className="text-center text-xs italic text-charcoal-500">
        "My Lord, increase me in knowledge" - Quran 20:114
      </Text>
    </View>
  );
};
