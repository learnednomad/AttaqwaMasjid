import { createQuery } from 'react-query-kit';

import type { EducationalContent } from '@/types';

import { client } from '../common';

type EducationalContentParams = {
  category?: string;
  ageTier?: string;
  difficulty?: string;
  type?: string;
  limit?: number;
  offset?: number;
};

type EducationalContentResponse = {
  content: EducationalContent[];
  total: number;
  hasMore: boolean;
};

// Helper function to normalize backend data to frontend types
const normalizeEducationalContent = (
  backendContent: any
): EducationalContent => ({
  ...backendContent,
  // Standardize type field
  type: backendContent.contentType || backendContent.type || 'article',
  // Standardize difficulty field
  difficulty:
    backendContent.difficultyLevel || backendContent.difficulty || 'beginner',
  // Standardize ageTier field
  ageTier:
    backendContent.ageTier === 'ALL_AGES'
      ? 'all'
      : backendContent.ageTier?.toLowerCase() || 'all',
  // Ensure duration field exists
  duration: backendContent.estimatedDuration || backendContent.duration || 10,
  // Ensure tags is always an array
  tags: Array.isArray(backendContent.tags) ? backendContent.tags : [],
});

export const useEducationalContent = createQuery<
  EducationalContentResponse,
  EducationalContentParams
>({
  queryKey: ['educational-content'],
  fetcher: async (params): Promise<EducationalContentResponse> => {
    const searchParams = new URLSearchParams();

    if (params.category) searchParams.append('subject', params.category);
    if (params.ageTier && params.ageTier !== 'all')
      searchParams.append('ageTier', params.ageTier);
    if (params.difficulty && params.difficulty !== 'all')
      searchParams.append('difficultyLevel', params.difficulty);
    if (params.type && params.type !== 'all')
      searchParams.append('contentType', params.type);
    if (params.limit) searchParams.append('limit', params.limit.toString());
    if (params.offset) searchParams.append('offset', params.offset.toString());

    const response = await client.get(`/education?${searchParams.toString()}`);

    // Normalize the content data to ensure consistency
    const normalizedContent = Array.isArray(response.data.data)
      ? response.data.data.map(normalizeEducationalContent)
      : [];

    return {
      content: normalizedContent,
      total: response.data.pagination?.total || normalizedContent.length,
      hasMore: response.data.pagination
        ? response.data.pagination.page < response.data.pagination.totalPages
        : false,
    };
  },
  staleTime: 5 * 60 * 1000, // 5 minutes
  gcTime: 10 * 60 * 1000, // 10 minutes
  retry: 3,
  retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
});

export const useEducationalContentById = createQuery<
  EducationalContent,
  { id: string }
>({
  queryKey: ['educational-content-by-id'],
  fetcher: async ({ id }): Promise<EducationalContent> => {
    const response = await client.get(`/education/${id}`);
    // Normalize the single content item
    return normalizeEducationalContent(response.data.content || response.data);
  },
  staleTime: 10 * 60 * 1000, // 10 minutes (longer for individual content)
  gcTime: 30 * 60 * 1000, // 30 minutes
  retry: 3,
  retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
});
