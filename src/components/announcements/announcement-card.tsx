import React from 'react';
import { Pressable, View } from 'react-native';

import { Text } from '@/components/ui';
import type { Announcement } from '@/types';

interface AnnouncementCardProps {
  announcement: Announcement;
  onPress?: () => void;
}

export function AnnouncementCard({
  announcement,
  onPress,
}: AnnouncementCardProps) {
  const getTypeColor = () => {
    switch (announcement.type) {
      case 'urgent':
        return 'bg-danger-50 border-danger-200';
      case 'event':
        return 'bg-primary-50 border-primary-200';
      case 'reminder':
        return 'bg-secondary-50 border-secondary-200';
      default:
        return 'bg-neutral-50 border-neutral-200';
    }
  };

  const getTypeTextColor = () => {
    switch (announcement.type) {
      case 'urgent':
        return 'text-danger-700';
      case 'event':
        return 'text-primary-700';
      case 'reminder':
        return 'text-secondary-700';
      default:
        return 'text-neutral-700';
    }
  };

  const getPriorityBadgeColor = () => {
    switch (announcement.priority) {
      case 'high':
        return 'bg-danger-100 text-danger-700';
      case 'medium':
        return 'bg-secondary-100 text-secondary-700';
      default:
        return 'bg-neutral-200 text-neutral-700';
    }
  };

  return (
    <Pressable onPress={onPress}>
      <View className={`mb-4 rounded-xl border p-4 ${getTypeColor()}`}>
        {/* Header */}
        <View className="mb-2 flex-row items-start justify-between">
          <View className="flex-1">
            <View className="mb-2 flex-row flex-wrap gap-2">
              <View className={`rounded-full px-3 py-1 ${getTypeColor()}`}>
                <Text
                  className={`text-xs font-medium capitalize ${getTypeTextColor()}`}
                >
                  {announcement.type}
                </Text>
              </View>
              {announcement.priority !== 'low' && (
                <View
                  className={`rounded-full px-3 py-1 ${getPriorityBadgeColor()}`}
                >
                  <Text className="text-xs font-medium capitalize">
                    {announcement.priority} Priority
                  </Text>
                </View>
              )}
            </View>
            <Text className="text-lg font-semibold text-charcoal-900">
              {announcement.title}
            </Text>
          </View>
        </View>

        {/* Content */}
        <Text
          className="mb-3 text-sm leading-5 text-charcoal-700"
          numberOfLines={3}
        >
          {announcement.content}
        </Text>

        {/* Tags */}
        {announcement.tags.length > 0 && (
          <View className="mb-3 flex-row flex-wrap gap-2">
            {announcement.tags.map((tag) => (
              <View key={tag} className="rounded-full bg-neutral-200 px-2 py-1">
                <Text className="text-xs text-neutral-700">#{tag}</Text>
              </View>
            ))}
          </View>
        )}

        {/* Footer */}
        <View className="flex-row items-center justify-between">
          <Text className="text-xs text-charcoal-500">
            By {announcement.author}
          </Text>
          <Text className="text-xs text-charcoal-500">
            {new Date(announcement.createdAt).toLocaleDateString()}
          </Text>
        </View>
      </View>
    </Pressable>
  );
}
