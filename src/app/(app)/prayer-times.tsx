import React from 'react';
import { View, ScrollView, RefreshControl, ActivityIndicator } from 'react-native';
import { Text, FocusAwareStatusBar } from '@/components/ui';
import { PrayerTimeCard } from '@/components/prayer-times/prayer-time-card';
import type { PrayerTime } from '@/types';
import { usePrayerTimes } from '@/api/prayer-times/use-prayer-times';
import { PRAYER_TIMES } from '@/data/masjid-data';

// Fallback data with real Masjid At-Taqwa times
const fallbackPrayerTimes = {
  date: PRAYER_TIMES.date,
  hijriDate: PRAYER_TIMES.hijriDate,
  prayers: PRAYER_TIMES.prayers.filter(prayer => prayer.name !== 'Sunrise').map(prayer => ({
    name: prayer.name as 'Fajr' | 'Dhuhr' | 'Asr' | 'Maghrib' | 'Isha',
    time: prayer.adhan,
    adhan: prayer.adhan,
    iqamah: prayer.iqamah || '+5 min',
  })),
  sunrise: PRAYER_TIMES.prayers.find(p => p.name === 'Sunrise')?.time || '6:53 AM',
  sunset: PRAYER_TIMES.prayers.find(p => p.name === 'Maghrib')?.adhan || '8:37 PM',
};

export default function PrayerTimesScreen() {
  const queryResult = usePrayerTimes();
  const { data: prayerTimesData, isLoading, refetch } = queryResult || {};
  const [refreshing, setRefreshing] = React.useState(false);
  const [currentTime, setCurrentTime] = React.useState(new Date());
  
  const prayerTimes = prayerTimesData || fallbackPrayerTimes;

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
      const adjustedHours = period === 'PM' && hours !== 12 ? hours + 12 : hours;
      const prayerMinutes = adjustedHours * 60 + minutes;
      
      if (prayerMinutes > now) {
        return prayer.name;
      }
    }
    return 'Fajr'; // If after Isha, next is Fajr
  };

  const nextPrayer = getNextPrayer();

  return (
    <>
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
          </View>

          {/* Prayer Times List */}
          <View className="px-6 py-6">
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
    </>
  );
}