import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import type { Announcement } from '@/types';

import { client } from '../common/client';

interface AnnouncementsResponse {
  announcements: Announcement[];
  total: number;
  page: number;
  limit: number;
}

interface AnnouncementFilters {
  type?: 'general' | 'urgent' | 'event' | 'reminder';
  priority?: 'low' | 'medium' | 'high';
  page?: number;
  limit?: number;
}

// Fetch announcements with filters
const fetchAnnouncements = async (
  filters?: AnnouncementFilters
): Promise<AnnouncementsResponse> => {
  const { data } = await client.get('/announcements', { params: filters });
  return {
    announcements: data.data,
    total: data.pagination.total,
    page: data.pagination.page,
    limit: data.pagination.limit,
  };
};

// Fetch single announcement
const fetchAnnouncement = async (id: string): Promise<Announcement> => {
  const { data } = await client.get(`/announcements/${id}`);
  return data.data; // API returns { data: {actual_data}, success: true }
};

// Create announcement (admin only)
const createAnnouncement = async (
  announcement: Omit<Announcement, 'id' | 'createdAt' | 'updatedAt'>
): Promise<Announcement> => {
  const { data } = await client.post('/announcements', announcement);
  return data.data; // API returns { data: {actual_data}, success: true }
};

// Update announcement (admin only)
const updateAnnouncement = async ({
  id,
  ...updates
}: Partial<Announcement> & { id: string }): Promise<Announcement> => {
  const { data } = await client.put(`/announcements/${id}`, updates);
  return data.data; // API returns { data: {actual_data}, success: true }
};

// Delete announcement (admin only)
const deleteAnnouncement = async (id: string): Promise<void> => {
  await client.delete(`/announcements/${id}`);
};

// Hooks
export const useAnnouncements = (filters?: AnnouncementFilters) => {
  return useQuery({
    queryKey: ['announcements', filters],
    queryFn: () => fetchAnnouncements(filters),
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
};

export const useAnnouncement = (id: string) => {
  return useQuery({
    queryKey: ['announcement', id],
    queryFn: () => fetchAnnouncement(id),
    enabled: !!id,
  });
};

export const useCreateAnnouncement = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createAnnouncement,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['announcements'] });
    },
  });
};

export const useUpdateAnnouncement = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateAnnouncement,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['announcements'] });
      queryClient.invalidateQueries({ queryKey: ['announcement', data.id] });
    },
  });
};

export const useDeleteAnnouncement = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteAnnouncement,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['announcements'] });
    },
  });
};
