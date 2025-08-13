import { useQuery } from '@tanstack/react-query';
import { client } from '../common/client';
import type { DailyPrayerTimes } from '@/types';

const fetchPrayerTimes = async (date?: string): Promise<DailyPrayerTimes> => {
  const params = date ? { date } : {};
  const { data } = await client.get('/prayer-times', { params });
  return data.data; // API returns { data: {actual_data}, success: true }
};

export const usePrayerTimes = (date?: string) => {
  return useQuery({
    queryKey: ['prayer-times', date || 'today'],
    queryFn: () => fetchPrayerTimes(date),
    staleTime: 1000 * 60 * 60, // 1 hour
    gcTime: 1000 * 60 * 60 * 24, // 24 hours
  });
};