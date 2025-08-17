import { Env } from '@env';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import { Pressable, ScrollView, View } from 'react-native';

import { LanguageItem } from '@/components/settings/language-item';
import { ThemeItem } from '@/components/settings/theme-item';
import { FocusAwareStatusBar, Text } from '@/components/ui';
import { useAuth } from '@/lib';

interface SettingsSectionProps {
  title: string;
  children: React.ReactNode;
}

const SettingsSection = ({ title, children }: SettingsSectionProps) => (
  <View className="mb-6">
    <Text className="mb-3 text-sm font-medium uppercase text-charcoal-500">
      {title}
    </Text>
    <View className="rounded-lg border border-neutral-200 bg-white">
      {children}
    </View>
  </View>
);

interface SettingsItemProps {
  icon: string;
  title: string;
  subtitle?: string;
  onPress?: () => void;
  showChevron?: boolean;
  textColor?: string;
}

const SettingsItem = ({ 
  icon, 
  title, 
  subtitle, 
  onPress, 
  showChevron = true,
  textColor = 'text-charcoal-900'
}: SettingsItemProps) => (
  <Pressable
    onPress={onPress}
    className="flex-row items-center justify-between px-4 py-3"
    disabled={!onPress}
  >
    <View className="flex-row items-center flex-1">
      <Ionicons name={icon as any} size={22} color="#238548" />
      <View className="ml-3 flex-1">
        <Text className={`text-base ${textColor}`}>{title}</Text>
        {subtitle && (
          <Text className="text-sm text-charcoal-500">{subtitle}</Text>
        )}
      </View>
    </View>
    {showChevron && onPress && (
      <Ionicons name="chevron-forward" size={16} color="#737373" />
    )}
  </Pressable>
);

const SettingsDivider = () => (
  <View className="border-t border-neutral-200" />
);

export default function Settings() {
  const router = useRouter();
  const user = useAuth.use.user();
  const status = useAuth.use.status();
  const signOut = useAuth.use.signOut();
  const hasEducationAccess = useAuth.use.hasEducationAccess();

  const isLoggedIn = status === 'signIn' && user;
  const isAdmin = user?.role === 'admin';

  return (
    <>
      <FocusAwareStatusBar />
      <ScrollView className="flex-1 bg-neutral-50">
        <View className="px-4 pt-6">
          {/* Header */}
          <View className="mb-6">
            <Text className="text-2xl font-bold text-charcoal-900">Settings</Text>
            {isLoggedIn && (
              <Text className="mt-1 text-base text-charcoal-600">
                Welcome, {user.email}
              </Text>
            )}
          </View>

          {/* Profile Section */}
          <SettingsSection title="Profile">
            {!isLoggedIn ? (
              <SettingsItem
                icon="person-circle-outline"
                title="Login to Education Portal"
                subtitle="Access Islamic courses and content"
                onPress={() => router.push('/auth/education-login')}
              />
            ) : (
              <>
                <SettingsItem
                  icon="person-circle-outline"
                  title="Account Information"
                  subtitle={`${user.email} • ${user.role}`}
                  showChevron={false}
                />
                <SettingsDivider />
                <SettingsItem
                  icon="log-out-outline"
                  title="Logout"
                  onPress={signOut}
                  textColor="text-danger-600"
                />
              </>
            )}
          </SettingsSection>

          {/* App Settings */}
          <SettingsSection title="App Settings">
            <View className="px-4 py-2">
              <LanguageItem />
            </View>
            <SettingsDivider />
            <View className="px-4 py-2">
              <ThemeItem />
            </View>
            <SettingsDivider />
            <SettingsItem
              icon="notifications-outline"
              title="Notifications"
              subtitle="Prayer times, announcements"
              onPress={() => {}}
            />
          </SettingsSection>

          {/* Islamic Features */}
          <SettingsSection title="Islamic Features">
            <SettingsItem
              icon="compass-outline"
              title="Qibla Direction"
              subtitle="Find direction to Mecca"
              onPress={() => router.push('/qibla')}
            />
            <SettingsDivider />
            <SettingsItem
              icon="calendar-outline"
              title="Islamic Calendar"
              subtitle="Hijri dates and events"
              onPress={() => {}}
            />
            <SettingsDivider />
            <SettingsItem
              icon="time-outline"
              title="Prayer Settings"
              subtitle="Calculation method, notifications"
              onPress={() => {}}
            />
            <SettingsDivider />
            <SettingsItem
              icon="book-outline"
              title="Quran"
              subtitle="Read and listen to Quran"
              onPress={() => router.push('/quran')}
            />
          </SettingsSection>

          {/* Education Portal - Only for authenticated users */}
          {hasEducationAccess() && (
            <SettingsSection title="Islamic Education">
              <SettingsItem
                icon="school-outline"
                title="Education Dashboard"
                subtitle="Browse courses and lessons"
                onPress={() => router.push('/education')}
              />
              <SettingsDivider />
              <SettingsItem
                icon="trophy-outline"
                title="My Progress"
                subtitle="Track learning achievements"
                onPress={() => router.push('/education/progress')}
              />
              <SettingsDivider />
              <SettingsItem
                icon="download-outline"
                title="Downloaded Content"
                subtitle="Offline courses and materials"
                onPress={() => {}}
              />
            </SettingsSection>
          )}

          {/* Admin Panel - Only for admin users */}
          {isAdmin && (
            <SettingsSection title="Admin Panel">
              <SettingsItem
                icon="settings-outline"
                title="Manage Announcements"
                subtitle="Create and edit announcements"
                onPress={() => {}}
              />
              <SettingsDivider />
              <SettingsItem
                icon="calendar-outline"
                title="Manage Events"
                subtitle="Create and edit events"
                onPress={() => router.push('/events')}
              />
              <SettingsDivider />
              <SettingsItem
                icon="people-outline"
                title="User Management"
                subtitle="Manage user accounts"
                onPress={() => {}}
              />
              <SettingsDivider />
              <SettingsItem
                icon="analytics-outline"
                title="Analytics"
                subtitle="App usage and statistics"
                onPress={() => {}}
              />
            </SettingsSection>
          )}

          {/* About Section */}
          <SettingsSection title="About Masjid At-Taqwa">
            <SettingsItem
              icon="information-circle-outline"
              title="About Us"
              subtitle="Learn about our masjid"
              onPress={() => {}}
            />
            <SettingsDivider />
            <SettingsItem
              icon="call-outline"
              title="Contact Us"
              subtitle="Get in touch with us"
              onPress={() => {}}
            />
            <SettingsDivider />
            <SettingsItem
              icon="location-outline"
              title="Visit Us"
              subtitle="Directions and prayer times"
              onPress={() => {}}
            />
          </SettingsSection>

          {/* Support */}
          <SettingsSection title="Support & Feedback">
            <SettingsItem
              icon="share-outline"
              title="Share App"
              subtitle="Invite others to use the app"
              onPress={() => {}}
            />
            <SettingsDivider />
            <SettingsItem
              icon="star-outline"
              title="Rate App"
              subtitle="Rate us on the app store"
              onPress={() => {}}
            />
            <SettingsDivider />
            <SettingsItem
              icon="help-circle-outline"
              title="Help & Support"
              subtitle="FAQs and contact support"
              onPress={() => {}}
            />
          </SettingsSection>

          {/* Legal */}
          <SettingsSection title="Legal">
            <SettingsItem
              icon="document-text-outline"
              title="Privacy Policy"
              onPress={() => {}}
            />
            <SettingsDivider />
            <SettingsItem
              icon="document-text-outline"
              title="Terms of Service"
              onPress={() => {}}
            />
            <SettingsDivider />
            <SettingsItem
              icon="code-slash-outline"
              title="App Version"
              subtitle={`Version ${Env.VERSION || '1.0.0'}`}
              showChevron={false}
            />
          </SettingsSection>

          {/* Bottom Spacing */}
          <View className="h-8" />
        </View>
      </ScrollView>
    </>
  );
}
