import { useRouter } from 'expo-router';
import React from 'react';
import { Pressable, RefreshControl, ScrollView, View } from 'react-native';

import { AnnouncementCard } from '@/components/announcements/announcement-card';
import { FocusAwareStatusBar, Text } from '@/components/ui';
import { RECENT_ANNOUNCEMENTS } from '@/data/masjid-data';
import type { Announcement } from '@/types';

// Real Masjid At-Taqwa announcements
const realAnnouncements: Announcement[] = RECENT_ANNOUNCEMENTS.map(
  (announcement) => ({
    id: announcement.id,
    title: announcement.title,
    content: announcement.content,
    type: announcement.type as 'urgent' | 'event' | 'general' | 'reminder',
    priority: announcement.priority as 'high' | 'medium' | 'low',
    author: 'Imam Mohammad Islam',
    tags:
      announcement.type === 'eid'
        ? ['eid', 'prayer', 'celebration']
        : announcement.type === 'ramadan'
          ? ['ramadan', 'tarawee', 'iftar']
          : announcement.type === 'event'
            ? ['hifz', 'graduation', 'education']
            : ['general', 'community'],
    createdAt: new Date(announcement.date).toISOString(),
    updatedAt: new Date(announcement.date).toISOString(),
    image: announcement.image,
    attachment: announcement.attachment,
  })
);

export default function AnnouncementsScreen() {
  const router = useRouter();
  const [refreshing, setRefreshing] = React.useState(false);
  const [filter, setFilter] = React.useState<
    'all' | 'urgent' | 'event' | 'general' | 'reminder'
  >('all');

  const onRefresh = React.useCallback(async () => {
    setRefreshing(true);
    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1000));
    setRefreshing(false);
  }, []);

  const filteredAnnouncements =
    filter === 'all'
      ? realAnnouncements
      : realAnnouncements.filter((a) => a.type === filter);

  const handleAnnouncementPress = (announcement: Announcement) => {
    // Navigate to announcement detail
    router.push(`/announcement/${announcement.id}`);
  };

  return (
    <>
      <FocusAwareStatusBar />
      <View className="flex-1 bg-white">
        <ScrollView
          contentContainerStyle={{ flexGrow: 1 }}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
        >
          {/* Header */}
          <View className="bg-primary-500 p-6">
            <Text className="text-2xl font-bold text-white">Announcements</Text>
            <Text className="mt-1 text-base text-white/80">
              Stay updated with the latest news
            </Text>
          </View>

          {/* Filter Tabs */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            className="border-b border-neutral-200 bg-white px-4 py-3"
          >
            {['all', 'urgent', 'event', 'general', 'reminder'].map((type) => (
              <Pressable
                key={type}
                onPress={() => setFilter(type as any)}
                className={`mr-3 rounded-full px-4 py-2 ${
                  filter === type ? 'bg-primary-500' : 'bg-neutral-100'
                }`}
              >
                <Text
                  className={`text-sm font-medium capitalize ${
                    filter === type ? 'text-white' : 'text-charcoal-700'
                  }`}
                >
                  {type === 'all' ? 'All' : type}
                </Text>
              </Pressable>
            ))}
          </ScrollView>

          {/* Announcements List */}
          <View className="px-6 py-4">
            {filteredAnnouncements.length > 0 ? (
              filteredAnnouncements.map((announcement) => (
                <AnnouncementCard
                  key={announcement.id}
                  announcement={announcement}
                  onPress={() => handleAnnouncementPress(announcement)}
                />
              ))
            ) : (
              <View className="flex-1 items-center justify-center py-20">
                <Text className="text-base text-charcoal-500">
                  No announcements found
                </Text>
              </View>
            )}
          </View>
        </ScrollView>
      </View>
    </>
  );
}
