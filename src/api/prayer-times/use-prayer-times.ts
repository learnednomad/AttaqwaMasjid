import { useQuery } from '@tanstack/react-query';
import { client } from '../common/client';
import type { DailyPrayerTimes } from '@/types';

const fetchPrayerTimes = async (date?: string): Promise<DailyPrayerTimes> => {
  try {
    const params = date ? { date } : {};
    const { data } = await client.get('/prayer-times', { params });
    return data.data || data; // API returns { data: {actual_data}, success: true }
  } catch (error) {
    console.error('Prayer times fetch error:', error);
    // Return default prayer times for Toronto
    return {
      date: new Date().toISOString().split('T')[0],
      fajr: '04:51',
      sunrise: '06:21', 
      dhuhr: '13:22',
      asr: '17:16',
      maghrib: '20:23',
      isha: '21:52',
      qibla: 58.5
    };
  }
};

export const usePrayerTimes = (date?: string) => {
  return useQuery({
    queryKey: ['prayer-times', date || 'today'],
    queryFn: () => fetchPrayerTimes(date),
    staleTime: 1000 * 60 * 60, // 1 hour
    gcTime: 1000 * 60 * 60 * 24, // 24 hours
    retry: 2,
    retryDelay: 1000,
    refetchOnMount: true,
    refetchOnWindowFocus: false,
    enabled: true,
  });
};