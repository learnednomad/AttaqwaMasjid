import { createMutation, createQuery } from 'react-query-kit';

import type { UserProgress } from '@/types';

import { client } from '../common';

type UserProgressResponse = {
  progress: UserProgress[];
  stats: {
    totalLessons: number;
    completedLessons: number;
    totalTimeSpent: number;
    currentStreak: number;
    averageScore: number;
  };
};

type UpdateProgressParams = {
  contentId: string;
  progress: number;
  completed?: boolean;
  quizScore?: number;
  timeSpent: number;
};

export const useUserProgress = createQuery<
  UserProgressResponse,
  { userId: string }
>({
  queryKey: ['user-progress'],
  fetcher: async ({ userId }): Promise<UserProgressResponse> => {
    const response = await client.get(`/users/${userId}/progress`);
    return response.data;
  },
});

export const useUpdateProgress = createMutation<
  UserProgress,
  UpdateProgressParams
>({
  mutationFn: async (params): Promise<UserProgress> => {
    const response = await client.post('/user-progress', params);
    return response.data;
  },
});

export const useUserAchievements = createQuery<any[], { userId: string }>({
  queryKey: ['user-achievements'],
  fetcher: async ({ userId }): Promise<any[]> => {
    const response = await client.get(`/users/${userId}/achievements`);
    return response.data;
  },
});
