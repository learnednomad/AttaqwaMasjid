import React from 'react';
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  View,
} from 'react-native';

import { usePrayerTimes } from '@/api/prayer-times/use-prayer-times';
import { PrayerTimeCard } from '@/components/prayer-times/prayer-time-card';
import { FocusAwareStatusBar, Text } from '@/components/ui';
import { IslamicErrorBoundary } from '@/components/islamic/IslamicErrorBoundary';
import { PRAYER_TIMES } from '@/data/masjid-data';

// Fallback data with real Masjid At-Taqwa times
const fallbackPrayerTimes = {
  date: PRAYER_TIMES.date,
  hijriDate: PRAYER_TIMES.hijriDate,
  prayers: PRAYER_TIMES.prayers
    .filter((prayer) => prayer.name !== 'Sunrise')
    .map((prayer) => ({
      name: prayer.name as 'Fajr' | 'Dhuhr' | 'Asr' | 'Maghrib' | 'Isha',
      time: prayer.adhan,
      adhan: prayer.adhan,
      iqamah: prayer.iqamah || '+5 min',
    })),
  sunrise:
    PRAYER_TIMES.prayers.find((p) => p.name === 'Sunrise')?.time || '6:53 AM',
  sunset:
    PRAYER_TIMES.prayers.find((p) => p.name === 'Maghrib')?.adhan || '8:37 PM',
};

export default function PrayerTimesScreen() {
  // Add null safety to prevent TypeError
  const queryResult = usePrayerTimes();

  // Only destructure if queryResult exists
  const {
    data: prayerTimesData,
    isLoading,
    refetch,
  } = queryResult || {
    data: null,
    isLoading: true,
    refetch: () => Promise.resolve(),
  };

  const [refreshing, setRefreshing] = React.useState(false);
  const [currentTime, setCurrentTime] = React.useState(new Date());

  const prayerTimes = prayerTimesData || fallbackPrayerTimes;
  
  // Get additional context from enhanced hook
  const { isOffline, isUsingFallback } = queryResult || { isOffline: false, isUsingFallback: false };

  // Update current time every minute
  React.useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 60000);
    return () => clearInterval(timer);
  }, []);

  const onRefresh = React.useCallback(async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  }, [refetch]);

  // Determine next prayer
  const getNextPrayer = () => {
    const now = currentTime.getHours() * 60 + currentTime.getMinutes();

    for (const prayer of prayerTimes.prayers) {
      const [time, period] = prayer.time.split(' ');
      const [hours, minutes] = time.split(':').map(Number);
      const adjustedHours =
        period === 'PM' && hours !== 12 ? hours + 12 : hours;
      const prayerMinutes = adjustedHours * 60 + minutes;

      if (prayerMinutes > now) {
        return prayer.name;
      }
    }
    return 'Fajr'; // If after Isha, next is Fajr
  };

  const nextPrayer = getNextPrayer();

  return (
    <IslamicErrorBoundary fallbackMessage="Prayer times are temporarily unavailable. Using offline Islamic prayer schedule.">
      <FocusAwareStatusBar />
      <View className="flex-1 bg-white">
        <ScrollView
          contentContainerStyle={{ flexGrow: 1 }}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
        >
          {/* Header with Date */}
          <View className="bg-primary-500 px-6 pb-8 pt-6">
            <Text className="text-lg font-medium text-white/90">
              Today's Prayer Times
            </Text>
            <Text className="mt-1 text-2xl font-bold text-white">
              {new Date().toLocaleDateString('en-US', {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric',
              })}
            </Text>
            <Text className="mt-1 text-base text-white/80">
              {prayerTimes.hijriDate}
            </Text>
            
            {/* Network Status Indicator */}
            {isUsingFallback && (
              <View className="mt-3 bg-orange-100 px-3 py-2 rounded-lg">
                <Text className="text-orange-800 text-sm text-center">
                  Using offline prayer times - verify with local mosque
                </Text>
              </View>
            )}
          </View>

          {/* Prayer Times List */}
          <View className="p-6">
            {isLoading ? (
              <View className="flex-1 items-center justify-center py-20">
                <ActivityIndicator size="large" color="#238548" />
              </View>
            ) : (
              prayerTimes.prayers.map((prayer) => (
                <PrayerTimeCard
                  key={prayer.name}
                  prayer={prayer}
                  isNext={prayer.name === nextPrayer}
                />
              ))
            )}
          </View>

          {/* Additional Info */}
          <View className="mx-6 mb-6 rounded-xl bg-secondary-50 p-4">
            <Text className="mb-3 text-base font-semibold text-charcoal-900">
              Additional Times
            </Text>
            <View className="flex-row justify-between">
              <View>
                <Text className="text-sm text-charcoal-600">Sunrise</Text>
                <Text className="mt-1 text-base font-medium text-charcoal-900">
                  {prayerTimes.sunrise}
                </Text>
              </View>
              <View>
                <Text className="text-sm text-charcoal-600">Sunset</Text>
                <Text className="mt-1 text-base font-medium text-charcoal-900">
                  {prayerTimes.sunset}
                </Text>
              </View>
            </View>
          </View>

          {/* Jummah Info */}
          <View className="mx-6 mb-6 rounded-xl bg-navy-50 p-4">
            <Text className="mb-2 text-base font-semibold text-navy-900">
              Friday Prayer (Jummah)
            </Text>
            <View className="flex-row justify-between">
              <View>
                <Text className="text-sm text-navy-600">1st Jummah</Text>
                <Text className="mt-1 text-base font-medium text-navy-900">
                  {PRAYER_TIMES.jummah[0].iqamah}
                </Text>
                <Text className="text-xs text-navy-500">
                  Khutbah: {PRAYER_TIMES.jummah[0].khutbah}
                </Text>
              </View>
              <View>
                <Text className="text-sm text-navy-600">2nd Jummah</Text>
                <Text className="mt-1 text-base font-medium text-navy-900">
                  {PRAYER_TIMES.jummah[1].iqamah}
                </Text>
                <Text className="text-xs text-navy-500">
                  Khutbah: {PRAYER_TIMES.jummah[1].khutbah}
                </Text>
              </View>
            </View>
          </View>
        </ScrollView>
      </View>
    </IslamicErrorBoundary>
  );
}
