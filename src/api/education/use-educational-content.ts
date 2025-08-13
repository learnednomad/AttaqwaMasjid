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

export const useEducationalContent = createQuery<
  EducationalContentResponse,
  EducationalContentParams
>({
  queryKey: ['educational-content'],
  fetcher: async (params): Promise<EducationalContentResponse> => {
    const searchParams = new URLSearchParams();
    
    if (params.category) searchParams.append('category', params.category);
    if (params.ageTier && params.ageTier !== 'all') searchParams.append('ageTier', params.ageTier);
    if (params.difficulty && params.difficulty !== 'all') searchParams.append('difficulty', params.difficulty);
    if (params.type && params.type !== 'all') searchParams.append('type', params.type);
    if (params.limit) searchParams.append('limit', params.limit.toString());
    if (params.offset) searchParams.append('offset', params.offset.toString());

    const response = await client.get(`/educational-content?${searchParams.toString()}`);
    return response.data;
  },
});

export const useEducationalContentById = createQuery<EducationalContent, { id: string }>({
  queryKey: ['educational-content-by-id'],
  fetcher: async ({ id }): Promise<EducationalContent> => {
    const response = await client.get(`/educational-content/${id}`);
    return response.data;
  },
});