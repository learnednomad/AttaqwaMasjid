import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useMemo } from 'react';
import { Pressable, ScrollView, View } from 'react-native';

import { useAnnouncements } from '@/api/announcements/use-announcements';
import { useEvents } from '@/api/events/use-events';
import { usePrayerTimes } from '@/api/prayer-times/use-prayer-times';
import { FocusAwareStatusBar, Text } from '@/components/ui';
import type { PrayerTime } from '@/types';

const getTimeUntilPrayer = (prayerTime: string) => {
  // Parse prayer time and calculate time difference
  const now = new Date();
  const [time, period] = prayerTime.split(' ');
  const [hours, minutes] = time.split(':').map(Number);

  const prayerDate = new Date();
  let prayerHours = hours;
  if (period === 'PM' && hours !== 12) prayerHours += 12;
  if (period === 'AM' && hours === 12) prayerHours = 0;

  prayerDate.setHours(prayerHours, minutes, 0, 0);

  // If prayer time has passed, it's for tomorrow
  if (prayerDate < now) {
    prayerDate.setDate(prayerDate.getDate() + 1);
  }

  const diffMs = prayerDate.getTime() - now.getTime();
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const diffMins = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));

  if (diffHours > 0) {
    return `${diffHours} hour${diffHours > 1 ? 's' : ''} ${diffMins} minute${diffMins !== 1 ? 's' : ''}`;
  }
  return `${diffMins} minute${diffMins !== 1 ? 's' : ''}`;
};

const findNextPrayer = (prayers: PrayerTime[]): PrayerTime | null => {
  const now = new Date();
  const currentTime = now.getHours() * 60 + now.getMinutes();

  for (const prayer of prayers) {
    const [time, period] = prayer.time.split(' ');
    const [hours, minutes] = time.split(':').map(Number);
    let prayerHours = hours;
    if (period === 'PM' && hours !== 12) prayerHours += 12;
    if (period === 'AM' && hours === 12) prayerHours = 0;

    const prayerTime = prayerHours * 60 + minutes;

    if (prayerTime > currentTime) {
      return prayer;
    }
  }

  // If no prayer today, return first prayer (for tomorrow)
  return prayers[0] || null;
};

export default function HomeScreen() {
  const router = useRouter();

  // Fetch data from APIs
  const { data: prayerData, isLoading: prayerLoading } = usePrayerTimes();
  const { data: announcementsData, isLoading: announcementsLoading } =
    useAnnouncements({ limit: 3 });
  const { data: eventsData, isLoading: eventsLoading } = useEvents({
    upcoming: true,
    limit: 3,
  });

  // Calculate next prayer
  const nextPrayer = useMemo(() => {
    if (!prayerData?.prayers) return null;
    return findNextPrayer(prayerData.prayers);
  }, [prayerData]);

  const quickActions = [
    {
      id: 'prayer',
      title: 'Prayer Times',
      icon: 'time-outline',
      color: 'bg-primary-100',
      iconColor: 'text-primary-600',
      route: '/prayer-times',
    },
    {
      id: 'qibla',
      title: 'Qibla',
      icon: 'compass-outline',
      color: 'bg-navy-100',
      iconColor: 'text-navy-600',
      route: '/qibla',
    },
    {
      id: 'quran',
      title: 'Quran',
      icon: 'book-outline',
      color: 'bg-secondary-100',
      iconColor: 'text-secondary-600',
      route: '/quran',
    },
    {
      id: 'donate',
      title: 'Donate',
      icon: 'heart-outline',
      color: 'bg-danger-100',
      iconColor: 'text-danger-600',
      route: '/donations',
    },
  ];

  // Format date helper
  const formatEventDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = date.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Tomorrow';
    if (diffDays < 7)
      return date.toLocaleDateString('en-US', { weekday: 'long' });
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'short',
      day: 'numeric',
    });
  };

  const formatAnnouncementDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = now.getTime() - date.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    });
  };

  return (
    <>
      <FocusAwareStatusBar />
      <ScrollView className="flex-1 bg-white">
        {/* Welcome Section */}
        <View className="bg-primary-500 px-6 pb-8 pt-6">
          <Text className="text-lg text-white/90">Assalamu Alaikum</Text>
          <Text className="mt-1 text-2xl font-bold text-white">
            Welcome to Masjid At-Taqwa
          </Text>
        </View>

        {/* Next Prayer Card */}
        <View className="mx-6 -mt-4 mb-6 rounded-xl bg-white p-4 shadow-lg">
          {prayerLoading ? (
            <View className="py-8">
              <Text className="text-center text-charcoal-500">
                Loading prayer times...
              </Text>
            </View>
          ) : nextPrayer ? (
            <>
              <View className="mb-2 flex-row items-center justify-between">
                <Text className="text-sm font-medium text-charcoal-600">
                  Next Prayer
                </Text>
                <Text className="text-xs text-primary-600">
                  {getTimeUntilPrayer(nextPrayer.time)}
                </Text>
              </View>
              <View className="flex-row items-center justify-between">
                <View>
                  <Text className="text-2xl font-bold text-charcoal-900">
                    {nextPrayer.name}
                  </Text>
                  <Text className="text-lg text-charcoal-700">
                    {nextPrayer.time}
                  </Text>
                </View>
                <Pressable
                  onPress={() => router.push('/prayer-times')}
                  className="rounded-full bg-primary-50 p-3"
                >
                  <Ionicons name="arrow-forward" size={24} color="#238548" />
                </Pressable>
              </View>
            </>
          ) : (
            <View className="py-8">
              <Text className="text-center text-charcoal-500">
                Unable to load prayer times
              </Text>
            </View>
          )}
        </View>

        {/* Quick Actions */}
        <View className="px-6 pb-6">
          <Text className="mb-4 text-lg font-semibold text-charcoal-900">
            Quick Actions
          </Text>
          <View className="flex-row flex-wrap gap-3">
            {quickActions.map((action) => (
              <Pressable
                key={action.id}
                onPress={() => router.push(action.route as any)}
                className="flex-1"
                style={{ minWidth: '45%' }}
              >
                <View className={`items-center rounded-xl p-4 ${action.color}`}>
                  <Ionicons
                    name={action.icon as any}
                    size={32}
                    color={action.iconColor.replace('text-', '#')}
                  />
                  <Text className="mt-2 text-sm font-medium text-charcoal-800">
                    {action.title}
                  </Text>
                </View>
              </Pressable>
            ))}
          </View>
        </View>

        {/* Upcoming Events */}
        <View className="px-6 pb-6">
          <View className="mb-3 flex-row items-center justify-between">
            <Text className="text-lg font-semibold text-charcoal-900">
              Upcoming Events
            </Text>
            <Pressable onPress={() => router.push('/events')}>
              <Text className="text-sm text-primary-600">See All</Text>
            </Pressable>
          </View>
          {eventsLoading ? (
            <Text className="py-4 text-center text-charcoal-500">
              Loading events...
            </Text>
          ) : eventsData?.events?.length ? (
            eventsData.events.slice(0, 3).map((event) => (
              <Pressable
                key={event.id}
                onPress={() => router.push('/events')}
                className="mb-3 rounded-lg bg-neutral-50 p-3"
              >
                <View className="flex-row items-center justify-between">
                  <View className="flex-1">
                    <Text className="text-sm font-medium text-charcoal-900">
                      {event.title}
                    </Text>
                    <Text className="mt-1 text-xs text-charcoal-600">
                      {formatEventDate(event.startTime)} at{' '}
                      {new Date(event.startTime).toLocaleTimeString('en-US', {
                        hour: '2-digit',
                        minute: '2-digit',
                        hour12: true,
                      })}
                    </Text>
                  </View>
                  <Ionicons name="chevron-forward" size={20} color="#737373" />
                </View>
              </Pressable>
            ))
          ) : (
            <Text className="py-4 text-center text-charcoal-500">
              No upcoming events
            </Text>
          )}
        </View>

        {/* Latest Announcements */}
        <View className="px-6 pb-6">
          <View className="mb-3 flex-row items-center justify-between">
            <Text className="text-lg font-semibold text-charcoal-900">
              Latest News
            </Text>
            <Pressable onPress={() => router.push('/announcements')}>
              <Text className="text-sm text-primary-600">See All</Text>
            </Pressable>
          </View>
          {announcementsLoading ? (
            <Text className="py-4 text-center text-charcoal-500">
              Loading announcements...
            </Text>
          ) : announcementsData?.announcements?.length ? (
            announcementsData.announcements.slice(0, 3).map((announcement) => (
              <Pressable
                key={announcement.id}
                onPress={() => router.push('/announcements')}
                className="mb-3 rounded-lg border border-neutral-200 bg-white p-3"
              >
                <View className="flex-row items-center justify-between">
                  <View className="flex-1">
                    <View className="mb-2 flex-row items-center">
                      <View
                        className={`rounded-full px-2 py-0.5 ${
                          announcement.type === 'urgent'
                            ? 'bg-danger-100'
                            : 'bg-primary-100'
                        }`}
                      >
                        <Text
                          className={`text-xs font-medium ${
                            announcement.type === 'urgent'
                              ? 'text-danger-700'
                              : 'text-primary-700'
                          }`}
                        >
                          {announcement.type}
                        </Text>
                      </View>
                      <Text className="ml-2 text-xs text-charcoal-500">
                        {formatAnnouncementDate(announcement.createdAt)}
                      </Text>
                    </View>
                    <Text className="text-sm font-medium text-charcoal-900">
                      {announcement.title}
                    </Text>
                  </View>
                  <Ionicons name="chevron-forward" size={20} color="#737373" />
                </View>
              </Pressable>
            ))
          ) : (
            <Text className="py-4 text-center text-charcoal-500">
              No announcements
            </Text>
          )}
        </View>

        {/* Donation CTA */}
        <View className="mx-6 mb-6 rounded-xl bg-gradient-to-r from-primary-500 to-primary-600 p-6">
          <Text className="mb-2 text-lg font-bold text-white">
            Support Your Masjid
          </Text>
          <Text className="mb-4 text-sm text-white/90">
            Your donations help us maintain the masjid and serve the community
            better.
          </Text>
          <Pressable
            onPress={() => router.push('/donations')}
            className="rounded-lg bg-white px-4 py-2"
          >
            <Text className="text-center text-sm font-semibold text-primary-600">
              Donate Now
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </>
  );
}
