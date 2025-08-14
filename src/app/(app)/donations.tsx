import { useRouter } from 'expo-router';
import React from 'react';
import { Pressable, RefreshControl, ScrollView, View } from 'react-native';

import { DonationCampaignCard } from '@/components/donations/donation-campaign-card';
import { Button, FocusAwareStatusBar, Text } from '@/components/ui';
import { DONATION_CAMPAIGNS } from '@/data/masjid-data';
import type { DonationCampaign } from '@/types';

// Real Masjid At-Taqwa donation campaigns
const realCampaigns: DonationCampaign[] = DONATION_CAMPAIGNS.map(
  (campaign) => ({
    id: campaign.id,
    title: campaign.title,
    description: campaign.description,
    targetAmount: campaign.targetAmount,
    currentAmount: campaign.currentAmount,
    type: campaign.type as 'zakat' | 'sadaqah' | 'masjid' | 'special',
    startDate: new Date().toISOString(),
    endDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString(), // 1 year from now
    active: campaign.active,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  })
);

export default function DonationsScreen() {
  const router = useRouter();
  const [refreshing, setRefreshing] = React.useState(false);
  const [selectedType, setSelectedType] = React.useState<
    'all' | 'zakat' | 'sadaqah' | 'masjid'
  >('all');

  const onRefresh = React.useCallback(async () => {
    setRefreshing(true);
    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1000));
    setRefreshing(false);
  }, []);

  const filteredCampaigns =
    selectedType === 'all'
      ? realCampaigns
      : realCampaigns.filter((c) => c.type === selectedType);

  const activeCampaigns = filteredCampaigns.filter((c) => c.active);
  const completedCampaigns = filteredCampaigns.filter((c) => !c.active);

  const handleCampaignPress = (campaign: DonationCampaign) => {
    router.push(`/donation/${campaign.id}`);
  };

  const handleQuickDonate = (type: 'zakat' | 'sadaqah' | 'general') => {
    router.push(`/donate?type=${type}`);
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
          <View className="bg-primary-500 p-6">
            <Text className="text-2xl font-bold text-white">
              Donations & Zakat
            </Text>
            <Text className="mt-1 text-base text-white/80">
              Support your community through giving
            </Text>
          </View>

          {/* Quick Donation Buttons */}
          <View className="bg-white px-6 py-4">
            <Text className="mb-3 text-base font-semibold text-charcoal-900">
              Quick Donation
            </Text>
            <View className="flex-row space-x-3">
              <Button
                onPress={() => handleQuickDonate('zakat')}
                variant="outline"
                size="sm"
                className="flex-1"
                label="Pay Zakat"
              />
              <Button
                onPress={() => handleQuickDonate('sadaqah')}
                variant="outline"
                size="sm"
                className="flex-1"
                label="Give Sadaqah"
              />
              <Button
                onPress={() => handleQuickDonate('general')}
                variant="outline"
                size="sm"
                className="flex-1"
                label="General"
              />
            </View>
          </View>

          {/* Filter Tabs */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            className="border-b border-neutral-200 bg-white px-4 py-3"
          >
            {['all', 'zakat', 'sadaqah', 'masjid', 'funeral'].map((type) => (
              <Pressable
                key={type}
                onPress={() => setSelectedType(type as any)}
                className={`mr-3 rounded-full px-4 py-2 ${
                  selectedType === type ? 'bg-primary-500' : 'bg-neutral-100'
                }`}
              >
                <Text
                  className={`text-sm font-medium capitalize ${
                    selectedType === type ? 'text-white' : 'text-charcoal-700'
                  }`}
                >
                  {type === 'masjid'
                    ? 'Masjid Fund'
                    : type === 'funeral'
                      ? 'Cemetery Project'
                      : type === 'sadaqah'
                        ? 'Sadaqa'
                        : type}
                </Text>
              </Pressable>
            ))}
          </ScrollView>

          {/* Active Campaigns */}
          {activeCampaigns.length > 0 && (
            <View className="px-6 py-4">
              <Text className="mb-3 text-lg font-semibold text-charcoal-900">
                Active Campaigns
              </Text>
              {activeCampaigns.map((campaign) => (
                <DonationCampaignCard
                  key={campaign.id}
                  campaign={campaign}
                  onPress={() => handleCampaignPress(campaign)}
                />
              ))}
            </View>
          )}

          {/* Completed Campaigns */}
          {completedCampaigns.length > 0 && (
            <View className="px-6 py-4">
              <Text className="mb-3 text-lg font-semibold text-charcoal-900">
                Completed Campaigns
              </Text>
              {completedCampaigns.map((campaign) => (
                <DonationCampaignCard
                  key={campaign.id}
                  campaign={campaign}
                  onPress={() => handleCampaignPress(campaign)}
                />
              ))}
            </View>
          )}

          {/* Empty State */}
          {filteredCampaigns.length === 0 && (
            <View className="flex-1 items-center justify-center py-20">
              <Text className="text-base text-charcoal-500">
                No campaigns found
              </Text>
            </View>
          )}

          {/* Zakat Calculator Link */}
          <View className="mx-6 mb-6 rounded-xl bg-secondary-50 p-4">
            <Text className="mb-2 text-base font-semibold text-charcoal-900">
              Zakat Calculator
            </Text>
            <Text className="mb-3 text-sm text-charcoal-600">
              Calculate your Zakat obligation based on your assets
            </Text>
            <Button
              onPress={() => router.push('/zakat-calculator')}
              size="sm"
              variant="secondary"
              label="Open Calculator"
            />
          </View>
        </ScrollView>
      </View>
    </>
  );
}
