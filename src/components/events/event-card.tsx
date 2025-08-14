import React from 'react';
import { Pressable, View } from 'react-native';

import { Image, Text } from '@/components/ui';
import type { Event } from '@/types';

interface EventCardProps {
  event: Event;
  onPress?: () => void;
}

export function EventCard({ event, onPress }: EventCardProps) {
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
    });
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });
  };

  const getTypeColor = () => {
    switch (event.type) {
      case 'prayer':
        return 'bg-primary-100 text-primary-700';
      case 'lecture':
        return 'bg-navy-100 text-navy-700';
      case 'community':
        return 'bg-secondary-100 text-secondary-700';
      case 'fundraiser':
        return 'bg-success-100 text-success-700';
      case 'youth':
        return 'bg-warning-100 text-warning-700';
      case 'sisters':
        return 'bg-danger-100 text-danger-700';
      default:
        return 'bg-neutral-200 text-neutral-700';
    }
  };

  return (
    <Pressable onPress={onPress}>
      <View className="mb-4 overflow-hidden rounded-xl bg-white shadow-sm">
        {/* Image */}
        {event.image && (
          <Image
            source={{ uri: event.image }}
            className="h-48 w-full"
            contentFit="cover"
          />
        )}

        <View className="p-4">
          {/* Date and Type */}
          <View className="mb-3 flex-row items-center justify-between">
            <View className="flex-row items-center">
              <View className="mr-3 items-center rounded-lg bg-primary-100 px-3 py-2">
                <Text className="text-xs font-medium text-primary-700">
                  {formatDate(event.startTime).split(' ')[1].toUpperCase()}
                </Text>
                <Text className="text-lg font-bold text-primary-700">
                  {new Date(event.startTime).getDate()}
                </Text>
              </View>
              <View>
                <Text className="text-xs text-charcoal-500">
                  {formatDate(event.startTime)}
                </Text>
                <Text className="text-sm font-medium text-charcoal-700">
                  {formatTime(event.startTime)} - {formatTime(event.endTime)}
                </Text>
              </View>
            </View>
            <View className={`rounded-full px-3 py-1 ${getTypeColor()}`}>
              <Text className="text-xs font-medium capitalize">
                {event.type}
              </Text>
            </View>
          </View>

          {/* Title and Description */}
          <Text className="mb-2 text-lg font-semibold text-charcoal-900">
            {event.title}
          </Text>
          <Text
            className="mb-3 text-sm leading-5 text-charcoal-600"
            numberOfLines={2}
          >
            {event.description}
          </Text>

          {/* Location and Speaker */}
          <View className="mb-3 space-y-2">
            <View className="flex-row items-center">
              <Text className="text-xs text-charcoal-500">📍 </Text>
              <Text className="text-sm text-charcoal-700">
                {event.location}
              </Text>
            </View>
            {event.speaker && (
              <View className="flex-row items-center">
                <Text className="text-xs text-charcoal-500">🎤 </Text>
                <Text className="text-sm text-charcoal-700">
                  {event.speaker}
                </Text>
              </View>
            )}
          </View>

          {/* Registration Info */}
          {event.registrationRequired && (
            <View className="rounded-lg bg-warning-50 p-3">
              <Text className="text-xs font-medium text-warning-700">
                Registration Required
              </Text>
              {event.capacity && (
                <Text className="mt-1 text-xs text-warning-600">
                  {event.attendees || 0} / {event.capacity} registered
                </Text>
              )}
            </View>
          )}
        </View>
      </View>
    </Pressable>
  );
}
