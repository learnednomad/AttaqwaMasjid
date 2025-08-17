import { useRouter } from 'expo-router';
import React from 'react';
import { Pressable, RefreshControl, ScrollView, View } from 'react-native';

import { AnnouncementCard } from '@/components/announcements/announcement-card';
import { EventCard } from '@/components/events/event-card';
import { FocusAwareStatusBar, Text } from '@/components/ui';
import { RECENT_ANNOUNCEMENTS } from '@/data/masjid-data';
import type { Announcement, Event } from '@/types';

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

// Mock events data
const mockEvents: Event[] = [
  {
    id: '1',
    title: 'Jummah Khutbah: Living with Purpose',
    description:
      "Join us for this week's Jummah prayer and an inspiring khutbah about finding and living with purpose in Islam.",
    startTime: '2024-01-19T12:30:00Z',
    endTime: '2024-01-19T13:30:00Z',
    location: 'Main Prayer Hall',
    type: 'prayer',
    speaker: 'Imam Ahmed Hassan',
    registrationRequired: false,
    createdAt: '2024-01-15T10:00:00Z',
    updatedAt: '2024-01-15T10:00:00Z',
  },
  {
    id: '2',
    title: 'Family Night: Islamic Trivia & Dinner',
    description:
      'A fun evening for the whole family with Islamic trivia, games, and a complimentary dinner. All ages welcome!',
    startTime: '2024-01-20T18:00:00Z',
    endTime: '2024-01-20T20:30:00Z',
    location: 'Community Hall',
    type: 'community',
    registrationRequired: true,
    registrationUrl: 'https://example.com/register',
    capacity: 100,
    attendees: 67,
    createdAt: '2024-01-14T15:30:00Z',
    updatedAt: '2024-01-14T15:30:00Z',
  },
  {
    id: '3',
    title: 'Youth Basketball Tournament',
    description:
      'Annual youth basketball tournament for ages 13-18. Teams of 5, registration deadline is January 25th.',
    startTime: '2024-01-27T10:00:00Z',
    endTime: '2024-01-27T16:00:00Z',
    location: 'Sports Complex',
    type: 'youth',
    registrationRequired: true,
    registrationUrl: 'https://example.com/tournament',
    capacity: 80,
    attendees: 45,
    createdAt: '2024-01-13T09:00:00Z',
    updatedAt: '2024-01-13T09:00:00Z',
  },
  {
    id: '4',
    title: 'Sisters Tea & Tafseer',
    description:
      'Monthly sisters gathering featuring tea, refreshments, and tafseer of Surah Maryam. Childcare provided.',
    startTime: '2024-01-21T14:00:00Z',
    endTime: '2024-01-21T16:00:00Z',
    location: 'Sisters Prayer Hall',
    type: 'sisters',
    speaker: 'Sister Aisha Ibrahim',
    registrationRequired: false,
    createdAt: '2024-01-12T14:00:00Z',
    updatedAt: '2024-01-12T14:00:00Z',
  },
  {
    id: '5',
    title: 'Masjid Renovation Fundraiser',
    description:
      'Join us for a special fundraising dinner to support the masjid renovation project. Your contribution makes a difference!',
    startTime: '2024-02-03T18:30:00Z',
    endTime: '2024-02-03T21:00:00Z',
    location: 'Banquet Hall',
    type: 'fundraiser',
    speaker: 'Board of Directors',
    registrationRequired: true,
    registrationUrl: 'https://example.com/fundraiser',
    capacity: 200,
    attendees: 134,
    createdAt: '2024-01-11T10:00:00Z',
    updatedAt: '2024-01-11T10:00:00Z',
  },
];

export default function AnnouncementsScreen() {
  const router = useRouter();
  const [refreshing, setRefreshing] = React.useState(false);
  const [contentType, setContentType] = React.useState<'all' | 'announcements' | 'events'>('all');
  const [filter, setFilter] = React.useState<'all' | 'urgent' | 'general' | 'upcoming' | 'past'>('all');

  const onRefresh = React.useCallback(async () => {
    setRefreshing(true);
    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1000));
    setRefreshing(false);
  }, []);

  // Get filtered content based on type and filter
  const getFilteredContent = () => {
    const now = new Date();
    
    if (contentType === 'announcements') {
      if (filter === 'all') return realAnnouncements;
      return realAnnouncements.filter((a) => a.type === filter);
    }
    
    if (contentType === 'events') {
      if (filter === 'all') return mockEvents;
      if (filter === 'upcoming') {
        return mockEvents.filter(event => new Date(event.startTime) >= now);
      }
      if (filter === 'past') {
        return mockEvents.filter(event => new Date(event.startTime) < now);
      }
      return mockEvents;
    }
    
    // contentType === 'all' - show both
    const filteredAnnouncements = filter === 'all' || filter === 'upcoming' || filter === 'past'
      ? realAnnouncements 
      : realAnnouncements.filter((a) => a.type === filter);
    
    const filteredEvents = filter === 'upcoming'
      ? mockEvents.filter(event => new Date(event.startTime) >= now)
      : filter === 'past'
        ? mockEvents.filter(event => new Date(event.startTime) < now)
        : mockEvents;
    
    return [...filteredAnnouncements, ...filteredEvents].sort((a, b) => {
      const aDate = 'startTime' in a ? new Date(a.startTime) : new Date(a.createdAt);
      const bDate = 'startTime' in b ? new Date(b.startTime) : new Date(b.createdAt);
      return bDate.getTime() - aDate.getTime();
    });
  };

  const filteredContent = getFilteredContent();

  const handleAnnouncementPress = (announcement: Announcement) => {
    router.push(`/announcement/${announcement.id}`);
  };

  const handleEventPress = (event: Event) => {
    router.push(`/event/${event.id}`);
  };

  // Get available filters based on content type
  const getFilterOptions = () => {
    if (contentType === 'announcements') {
      return ['all', 'urgent', 'general'];
    }
    if (contentType === 'events') {
      return ['all', 'upcoming', 'past'];
    }
    return ['all', 'upcoming', 'urgent', 'general'];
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
            <Text className="text-2xl font-bold text-white">
              {contentType === 'announcements' ? 'Announcements' : 
               contentType === 'events' ? 'Events' : 'Updates'}
            </Text>
            <Text className="mt-1 text-base text-white/80">
              Stay updated with the latest news and events
            </Text>
          </View>

          {/* Content Type Tabs */}
          <View className="flex-row bg-white px-6 py-3 border-b border-neutral-200">
            {[
              { key: 'all', label: 'All Updates' },
              { key: 'announcements', label: 'News' },
              { key: 'events', label: 'Events' }
            ].map((type) => (
              <Pressable
                key={type.key}
                onPress={() => {
                  setContentType(type.key as any);
                  setFilter('all'); // Reset filter when changing content type
                }}
                className={`mr-3 rounded-full px-4 py-2 ${
                  contentType === type.key ? 'bg-primary-500' : 'bg-neutral-100'
                }`}
              >
                <Text
                  className={`text-sm font-medium ${
                    contentType === type.key ? 'text-white' : 'text-charcoal-700'
                  }`}
                >
                  {type.label}
                </Text>
              </Pressable>
            ))}
          </View>

          {/* Filter Tabs */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            className="border-b border-neutral-200 bg-white px-6 py-3"
          >
            {getFilterOptions().map((filterOption) => (
              <Pressable
                key={filterOption}
                onPress={() => setFilter(filterOption as any)}
                className={`mr-3 rounded-full px-4 py-2 ${
                  filter === filterOption ? 'bg-primary-100' : 'bg-neutral-50'
                }`}
              >
                <Text
                  className={`text-sm font-medium capitalize ${
                    filter === filterOption ? 'text-primary-700' : 'text-charcoal-600'
                  }`}
                >
                  {filterOption}
                </Text>
              </Pressable>
            ))}
          </ScrollView>

          {/* Content List */}
          <View className="px-6 py-4">
            {filteredContent.length > 0 ? (
              filteredContent.map((item) => {
                // Check if item is an Event or Announcement
                if ('startTime' in item) {
                  // It's an Event
                  return (
                    <EventCard
                      key={`event-${item.id}`}
                      event={item as Event}
                      onPress={() => handleEventPress(item as Event)}
                    />
                  );
                } else {
                  // It's an Announcement
                  return (
                    <AnnouncementCard
                      key={`announcement-${item.id}`}
                      announcement={item as Announcement}
                      onPress={() => handleAnnouncementPress(item as Announcement)}
                    />
                  );
                }
              })
            ) : (
              <View className="flex-1 items-center justify-center py-20">
                <Text className="text-base text-charcoal-500">
                  {contentType === 'announcements' ? 'No announcements found' :
                   contentType === 'events' ? 'No events found' : 'No updates found'}
                </Text>
              </View>
            )}
          </View>
        </ScrollView>
      </View>
    </>
  );
}
