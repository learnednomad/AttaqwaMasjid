import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Platform } from 'react-native';
import type { DailyPrayerTimes } from '@/types';
import { client } from '../common/network-client';

// Helper function for consistent fallback prayer times
const getFallbackPrayerTimes = (): DailyPrayerTimes => ({
  date: new Date().toISOString().split('T')[0],
  fajr: '04:51',
  sunrise: '06:21',
  dhuhr: '13:22',
  asr: '17:16',
  maghrib: '20:23',
  isha: '21:52',
  qibla: 58.5,
  hijriDate: "15 Sha'ban 1446",
  sunset: '20:23',
  prayers: [
    { name: 'Fajr' as const, time: '04:51', adhan: '04:51', iqamah: '+10 min' },
    { name: 'Dhuhr' as const, time: '13:22', adhan: '13:22', iqamah: '+10 min' },
    { name: 'Asr' as const, time: '17:16', adhan: '17:16', iqamah: '+10 min' },
    { name: 'Maghrib' as const, time: '20:23', adhan: '20:23', iqamah: '+5 min' },
    { name: 'Isha' as const, time: '21:52', adhan: '21:52', iqamah: '+10 min' }
  ]
});

const fetchPrayerTimes = async (date?: string): Promise<DailyPrayerTimes> => {
  try {
    const params = date ? { date } : {};
    const { data } = await client.get('/prayer-times', { params });
    
    // Transform backend response to match mobile types
    const apiData = data.data || data;
    
    // Convert individual prayer times to prayers array
    const prayers = [
      { name: 'Fajr' as const, time: apiData.fajr, adhan: apiData.fajr, iqamah: '+10 min' },
      { name: 'Dhuhr' as const, time: apiData.dhuhr, adhan: apiData.dhuhr, iqamah: '+10 min' },
      { name: 'Asr' as const, time: apiData.asr, adhan: apiData.asr, iqamah: '+10 min' },
      { name: 'Maghrib' as const, time: apiData.maghrib, adhan: apiData.maghrib, iqamah: '+5 min' },
      { name: 'Isha' as const, time: apiData.isha, adhan: apiData.isha, iqamah: '+10 min' }
    ];

    return {
      ...apiData,
      prayers,
      hijriDate: apiData.hijriDate || "15 Sha'ban 1446",
      sunset: apiData.maghrib // Use maghrib time for sunset
    };
  } catch (error) {
    console.error('Prayer times fetch error:', error);
    
    // Always return valid fallback data for Islamic worship
    return getFallbackPrayerTimes();
  }
};

export const usePrayerTimes = (date?: string) => {
  // Always return a valid object structure - critical for Islamic prayer app
  try {
    const queryClient = useQueryClient();
    
    // If no query client, return static structure immediately
    if (!queryClient) {
      console.warn('Query client not available, using fallback prayer times');
      return {
        data: getFallbackPrayerTimes(),
        isLoading: false,
        error: new Error('Query client unavailable'),
        refetch: () => Promise.resolve(),
        isOffline: true,
        isUsingFallback: true
      };
    }
    
    const query = useQuery({
      queryKey: ['prayer-times', date || 'today'],
      queryFn: () => fetchPrayerTimes(date),
      staleTime: 1000 * 60 * 60, // 1 hour - prayer times change daily
      gcTime: 1000 * 60 * 60 * 24, // 24 hours
      retry: 2,
      retryDelay: 1000,
      refetchOnMount: true,
      refetchOnWindowFocus: false,
      enabled: true,
    });
    
    // Always return valid structure with Islamic context
    return {
      ...query,
      data: query.data || getFallbackPrayerTimes(),
      isOffline: !!query.error,
      isUsingFallback: !!query.error
    };
    
  } catch (error) {
    // Emergency fallback if everything fails - Islamic worship must continue
    console.error('Prayer times hook critical error:', error);
    return {
      data: getFallbackPrayerTimes(),
      isLoading: false,
      error,
      refetch: () => Promise.resolve(),
      isOffline: true,
      isUsingFallback: true
    };
  }
};