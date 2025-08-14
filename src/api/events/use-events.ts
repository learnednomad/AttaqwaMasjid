import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import type { Event } from '@/types';

import { client } from '../common/client';

interface EventsResponse {
  events: Event[];
  total: number;
  page: number;
  limit: number;
}

interface EventFilters {
  type?:
    | 'prayer'
    | 'lecture'
    | 'community'
    | 'fundraiser'
    | 'youth'
    | 'sisters';
  upcoming?: boolean;
  page?: number;
  limit?: number;
}

// Fetch events with filters
const fetchEvents = async (filters?: EventFilters): Promise<EventsResponse> => {
  const { data } = await client.get('/events', { params: filters });
  return {
    events: data.data,
    total: data.pagination.total,
    page: data.pagination.page,
    limit: data.pagination.limit,
  };
};

// Fetch single event
const fetchEvent = async (id: string): Promise<Event> => {
  const { data } = await client.get(`/events/${id}`);
  return data.data; // API returns { data: {actual_data}, success: true }
};

// Create event (admin only)
const createEvent = async (
  event: Omit<Event, 'id' | 'createdAt' | 'updatedAt'>
): Promise<Event> => {
  const { data } = await client.post('/events', event);
  return data.data; // API returns { data: {actual_data}, success: true }
};

// Update event (admin only)
const updateEvent = async ({
  id,
  ...updates
}: Partial<Event> & { id: string }): Promise<Event> => {
  const { data } = await client.put(`/events/${id}`, updates);
  return data.data; // API returns { data: {actual_data}, success: true }
};

// Delete event (admin only)
const deleteEvent = async (id: string): Promise<void> => {
  await client.delete(`/events/${id}`);
};

// Register for event
const registerForEvent = async (
  eventId: string
): Promise<{ success: boolean; message: string }> => {
  const { data } = await client.post(`/events/${eventId}/register`);
  return data.data; // API returns { data: {actual_data}, success: true }
};

// Cancel registration
const cancelRegistration = async (
  eventId: string
): Promise<{ success: boolean; message: string }> => {
  const { data } = await client.delete(`/events/${eventId}/register`);
  return data.data; // API returns { data: {actual_data}, success: true }
};

// Hooks
export const useEvents = (filters?: EventFilters) => {
  return useQuery({
    queryKey: ['events', filters],
    queryFn: () => fetchEvents(filters),
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
};

export const useEvent = (id: string) => {
  return useQuery({
    queryKey: ['event', id],
    queryFn: () => fetchEvent(id),
    enabled: !!id,
  });
};

export const useCreateEvent = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createEvent,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['events'] });
    },
  });
};

export const useUpdateEvent = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateEvent,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['events'] });
      queryClient.invalidateQueries({ queryKey: ['event', data.id] });
    },
  });
};

export const useDeleteEvent = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteEvent,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['events'] });
    },
  });
};

export const useRegisterForEvent = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: registerForEvent,
    onSuccess: (_, eventId) => {
      queryClient.invalidateQueries({ queryKey: ['event', eventId] });
      queryClient.invalidateQueries({ queryKey: ['events'] });
    },
  });
};

export const useCancelRegistration = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: cancelRegistration,
    onSuccess: (_, eventId) => {
      queryClient.invalidateQueries({ queryKey: ['event', eventId] });
      queryClient.invalidateQueries({ queryKey: ['events'] });
    },
  });
};
