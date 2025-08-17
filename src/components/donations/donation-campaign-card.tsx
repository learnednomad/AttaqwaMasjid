import React, { useEffect, useRef } from 'react';
import { Pressable, View } from 'react-native';

import { Image, ProgressBar, Text } from '@/components/ui';
import type { ProgressBarRef } from '@/components/ui';
import type { DonationCampaign } from '@/types';

interface DonationCampaignCardProps {
  campaign: DonationCampaign;
  onPress?: () => void;
}

export function DonationCampaignCard({
  campaign,
  onPress,
}: DonationCampaignCardProps) {
  const progressRef = useRef<ProgressBarRef>(null);
  const progressPercentage =
    (campaign.currentAmount / campaign.targetAmount) * 100;

  useEffect(() => {
    progressRef.current?.setProgress(progressPercentage);
  }, [progressPercentage]);
  const remainingAmount = campaign.targetAmount - campaign.currentAmount;
  const daysLeft = Math.ceil(
    (new Date(campaign.endDate).getTime() - new Date().getTime()) /
      (1000 * 60 * 60 * 24)
  );

  const getTypeColor = () => {
    switch (campaign.type) {
      case 'zakat':
        return 'bg-primary-100 text-primary-700 border-primary-200';
      case 'sadaqah':
        return 'bg-secondary-100 text-secondary-700 border-secondary-200';
      case 'masjid':
        return 'bg-navy-100 text-navy-700 border-navy-200';
      case 'special':
        return 'bg-danger-100 text-danger-700 border-danger-200';
      default:
        return 'bg-neutral-100 text-neutral-700 border-neutral-200';
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <Pressable onPress={onPress}>
      <View className="mb-4 overflow-hidden rounded-xl bg-white shadow-sm">
        {/* Image */}
        {campaign.image && (
          <Image
            source={{ uri: campaign.image }}
            className="h-48 w-full"
            contentFit="cover"
          />
        )}

        <View className="p-4">
          {/* Type Badge */}
          <View className="mb-3 flex-row items-center justify-between">
            <View className={`rounded-full border px-3 py-1 ${getTypeColor()}`}>
              <Text className="text-xs font-medium capitalize">
                {campaign.type === 'masjid' ? 'Masjid Fund' : campaign.type}
              </Text>
            </View>
            {campaign.active && daysLeft > 0 && (
              <Text className="text-xs text-charcoal-500">
                {daysLeft} days left
              </Text>
            )}
          </View>

          {/* Title and Description */}
          <Text className="mb-2 text-lg font-semibold text-charcoal-900">
            {campaign.title}
          </Text>
          <Text
            className="mb-4 text-sm leading-5 text-charcoal-600"
            numberOfLines={2}
          >
            {campaign.description}
          </Text>

          {/* Progress Bar */}
          <View className="mb-2">
            <ProgressBar ref={progressRef} className="h-2" />
          </View>

          {/* Amount Details */}
          <View className="mb-3 flex-row items-end justify-between">
            <View>
              <Text className="text-xs text-charcoal-500">Raised</Text>
              <Text className="text-lg font-bold text-primary-600">
                {formatCurrency(campaign.currentAmount)}
              </Text>
            </View>
            <View className="items-end">
              <Text className="text-xs text-charcoal-500">Goal</Text>
              <Text className="text-base font-medium text-charcoal-700">
                {formatCurrency(campaign.targetAmount)}
              </Text>
            </View>
          </View>

          {/* Status */}
          {!campaign.active && (
            <View className="rounded-lg bg-neutral-100 p-2">
              <Text className="text-center text-xs font-medium text-neutral-600">
                Campaign Ended
              </Text>
            </View>
          )}
          {campaign.active && progressPercentage >= 100 && (
            <View className="rounded-lg bg-success-100 p-2">
              <Text className="text-center text-xs font-medium text-success-700">
                Goal Achieved! 🎉
              </Text>
            </View>
          )}
          {campaign.active && progressPercentage < 100 && (
            <View className="rounded-lg bg-primary-50 p-2">
              <Text className="text-center text-xs font-medium text-primary-700">
                {formatCurrency(remainingAmount)} needed to reach goal
              </Text>
            </View>
          )}
        </View>
      </View>
    </Pressable>
  );
}
