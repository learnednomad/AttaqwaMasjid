import { createMutation, createQuery } from 'react-query-kit';

import type { EducationalContent } from '@/types';

import { client } from '../common';

type BookmarkParams = {
  contentId: string;
};

export const useBookmarks = createQuery<
  EducationalContent[],
  { userId: string }
>({
  queryKey: ['user-bookmarks'],
  fetcher: async ({ userId }): Promise<EducationalContent[]> => {
    const response = await client.get(`/users/${userId}/bookmarks`);
    return response.data;
  },
});

export const useAddBookmark = createMutation<
  { success: boolean },
  BookmarkParams
>({
  mutationFn: async (params): Promise<{ success: boolean }> => {
    const response = await client.post('/bookmarks', params);
    return response.data;
  },
});

export const useRemoveBookmark = createMutation<
  { success: boolean },
  BookmarkParams
>({
  mutationFn: async (params): Promise<{ success: boolean }> => {
    const response = await client.delete(`/bookmarks/${params.contentId}`);
    return response.data;
  },
});

export const useIsBookmarked = createQuery<
  { isBookmarked: boolean },
  { userId: string; contentId: string }
>({
  queryKey: ['is-bookmarked'],
  fetcher: async ({
    userId,
    contentId,
  }): Promise<{ isBookmarked: boolean }> => {
    const response = await client.get(
      `/users/${userId}/bookmarks/${contentId}/status`
    );
    return response.data;
  },
});
