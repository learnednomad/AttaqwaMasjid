import React from 'react';
import { View } from 'react-native';
import { Text } from '@/components/ui';
import type { PrayerTime } from '@/types';

interface PrayerTimeCardProps {
  prayer: PrayerTime;
  isNext?: boolean;
  isActive?: boolean;
}

export function PrayerTimeCard({ prayer, isNext, isActive }: PrayerTimeCardProps) {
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
      <View className="flex-row items-center justify-between">
        <View className="flex-1">
          <Text
            className={`text-lg font-semibold ${
              isActive ? 'text-white' : 'text-charcoal-900'
            }`}
          >
            {prayer.name}
          </Text>
          {isNext && !isActive && (
            <Text className="text-sm text-primary-600">Next Prayer</Text>
          )}
          {isActive && (
            <Text className="text-sm text-white">Now</Text>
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
          <View className="mt-1 flex-row space-x-4">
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
                {prayer.adhan}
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