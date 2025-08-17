import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useState } from 'react';
import { View } from 'react-native';

import { Text } from '@/components/ui';
import type { PrayerTime } from '@/types';

interface PrayerTimeCardProps {
  prayer: PrayerTime;
  isNext?: boolean;
  isActive?: boolean;
  isOffline?: boolean;
  lastUpdated?: Date;
  showCountdown?: boolean;
}

/**
 * Calculate time remaining until prayer
 */
const getTimeUntilPrayer = (prayerTime: string): string | null => {
  try {
    const now = new Date();
    const [time, period] = prayerTime.split(' ');
    const [hours, minutes] = time.split(':').map(Number);

    let prayerHours = hours;
    if (period?.toLowerCase() === 'pm' && hours !== 12) {
      prayerHours += 12;
    } else if (period?.toLowerCase() === 'am' && hours === 12) {
      prayerHours = 0;
    }

    const prayerDate = new Date(now);
    prayerDate.setHours(prayerHours, minutes, 0, 0);

    // If prayer time has passed today, check if it's for tomorrow
    if (prayerDate <= now) {
      prayerDate.setDate(prayerDate.getDate() + 1);
    }

    const diff = prayerDate.getTime() - now.getTime();
    const hoursLeft = Math.floor(diff / (1000 * 60 * 60));
    const minutesLeft = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

    if (hoursLeft > 0) {
      return `${hoursLeft}h ${minutesLeft}m`;
    } else if (minutesLeft > 0) {
      return `${minutesLeft}m`;
    } else {
      return 'Now';
    }
  } catch (_error) {
    return null;
  }
};

export function PrayerTimeCard({
  prayer,
  isNext,
  isActive,
  isOffline,
  lastUpdated,
  showCountdown = true,
}: PrayerTimeCardProps) {
  const [countdown, setCountdown] = useState<string | null>(null);

  useEffect(() => {
    if (showCountdown && isNext && !isActive) {
      const updateCountdown = () => {
        setCountdown(getTimeUntilPrayer(prayer.time));
      };

      updateCountdown();
      const interval = setInterval(updateCountdown, 60000); // Update every minute

      return () => clearInterval(interval);
    }
  }, [prayer.time, isNext, isActive, showCountdown]);

  return (
    <View
      className={`mb-3 rounded-xl p-4 ${
        isActive
          ? 'bg-primary-500'
          : isNext
            ? 'border-2 border-primary-500 bg-primary-50'
            : 'bg-neutral-100'
      }`}
    >
      {/* Offline Indicator */}
      {isOffline && (
        <View className="mb-2 flex-row items-center justify-between rounded-lg bg-orange-100 px-2 py-1">
          <View className="flex-row items-center">
            <Ionicons name="cloud-offline-outline" size={14} color="#EA580C" />
            <Text className="ml-1 text-xs text-orange-700">
              Offline - using cached times (accurate for 7 days)
            </Text>
          </View>
          {lastUpdated && (
            <Text className="text-xs text-orange-600">
              Updated{' '}
              {Math.floor(
                (Date.now() - lastUpdated.getTime()) / (1000 * 60 * 60)
              )}
              h ago
            </Text>
          )}
        </View>
      )}

      <View className="flex-row items-center justify-between">
        <View className="flex-1">
          <View className="flex-row items-center">
            <Text
              className={`text-lg font-semibold ${
                isActive ? 'text-white' : 'text-charcoal-900'
              }`}
            >
              {prayer.name}
            </Text>
            {isNext && !isActive && countdown && (
              <View className="ml-2 rounded-full bg-primary-100 px-2 py-1">
                <Text className="text-xs font-medium text-primary-700">
                  in {countdown}
                </Text>
              </View>
            )}
          </View>
          {isNext && !isActive && (
            <Text className="text-sm text-primary-600">Next Prayer</Text>
          )}
          {isActive && (
            <View className="flex-row items-center">
              <Ionicons name="radio-button-on" size={12} color="white" />
              <Text className="ml-1 text-sm text-white">
                Now - Time for Prayer
              </Text>
            </View>
          )}
        </View>

        <View className="items-end">
          <View className="flex-row items-baseline">
            <Text
              className={`text-2xl font-bold ${
                isActive ? 'text-white' : 'text-charcoal-900'
              }`}
            >
              {prayer.time}
            </Text>
          </View>
          <View className="mt-1 flex-row justify-between">
            <View className="flex-row items-center">
              <Text
                className={`text-xs ${
                  isActive ? 'text-white/80' : 'text-charcoal-600'
                }`}
              >
                Adhan:{' '}
              </Text>
              <Text
                className={`text-xs font-medium ${
                  isActive ? 'text-white' : 'text-charcoal-800'
                }`}
              >
                {prayer.adhan + '  '}
              </Text>
            </View>
            <View className="flex-row items-center">
              <Text
                className={`text-xs ${
                  isActive ? 'text-white/80' : 'text-charcoal-600'
                }`}
              >
                Iqamah:{' '}
              </Text>
              <Text
                className={`text-xs font-medium ${
                  isActive ? 'text-white' : 'text-charcoal-800'
                }`}
              >
                {prayer.iqamah}
              </Text>
            </View>
          </View>
        </View>
      </View>
    </View>
  );
}
