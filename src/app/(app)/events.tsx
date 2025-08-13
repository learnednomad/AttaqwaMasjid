import React from 'react';
import { View, ScrollView, RefreshControl, Pressable } from 'react-native';
import { Text, FocusAwareStatusBar, Button } from '@/components/ui';
import { EventCard } from '@/components/events/event-card';
import { useRouter } from 'expo-router';
import type { Event } from '@/types';

// Mock data
const mockEvents: Event[] = [
  {
    id: '1',
    title: 'Jummah Khutbah: Living with Purpose',
    description: 'Join us for this week\'s Jummah prayer and an inspiring khutbah about finding and living with purpose in Islam.',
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
    description: 'A fun evening for the whole family with Islamic trivia, games, and a complimentary dinner. All ages welcome!',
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
    description: 'Annual youth basketball tournament for ages 13-18. Teams of 5, registration deadline is January 25th.',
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
    description: 'Monthly sisters gathering featuring tea, refreshments, and tafseer of Surah Maryam. Childcare provided.',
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
    description: 'Join us for a special fundraising dinner to support the masjid renovation project. Your contribution makes a difference!',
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

export default function EventsScreen() {
  const router = useRouter();
  const [refreshing, setRefreshing] = React.useState(false);
  const [filter, setFilter] = React.useState<'all' | 'upcoming' | 'past'>('upcoming');

  const onRefresh = React.useCallback(async () => {
    setRefreshing(true);
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));
    setRefreshing(false);
  }, []);

  const now = new Date();
  const filteredEvents = mockEvents.filter(event => {
    const eventDate = new Date(event.startTime);
    if (filter === 'upcoming') {
      return eventDate >= now;
    } else if (filter === 'past') {
      return eventDate < now;
    }
    return true;
  });

  const handleEventPress = (event: Event) => {
    router.push(`/event/${event.id}`);
  };

  return (
    <>
      <FocusAwareStatusBar />
      <View className="flex-1 bg-neutral-50">
        <ScrollView
          contentContainerStyle={{ flexGrow: 1 }}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
        >
          {/* Header */}
          <View className="bg-primary-500 px-6 pb-6 pt-6">
            <Text className="text-2xl font-bold text-white">
              Upcoming Events
            </Text>
            <Text className="mt-1 text-base text-white/80">
              Join our community activities
            </Text>
          </View>

          {/* Filter Tabs */}
          <View className="flex-row bg-white px-6 py-3">
            {['upcoming', 'past', 'all'].map((type) => (
              <Pressable
                key={type}
                onPress={() => setFilter(type as any)}
                className={`mr-3 rounded-full px-4 py-2 ${
                  filter === type
                    ? 'bg-primary-500'
                    : 'bg-neutral-100'
                }`}
              >
                <Text
                  className={`text-sm font-medium capitalize ${
                    filter === type ? 'text-white' : 'text-charcoal-700'
                  }`}
                >
                  {type}
                </Text>
              </Pressable>
            ))}
          </View>

          {/* Events List */}
          <View className="px-6 py-4">
            {filteredEvents.length > 0 ? (
              filteredEvents.map((event) => (
                <EventCard
                  key={event.id}
                  event={event}
                  onPress={() => handleEventPress(event)}
                />
              ))
            ) : (
              <View className="flex-1 items-center justify-center py-20">
                <Text className="mb-4 text-base text-charcoal-500">
                  No events found
                </Text>
                {filter === 'past' && (
                  <Button
                    onPress={() => setFilter('upcoming')}
                    variant="outline"
                    size="sm"
                    label="View Upcoming Events"
                  />
                )}
              </View>
            )}
          </View>
        </ScrollView>
      </View>
    </>
  );
}