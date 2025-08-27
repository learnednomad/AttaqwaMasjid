import * as Notifications from 'expo-notifications';
import * as BackgroundFetch from 'expo-background-fetch';
import * as TaskManager from 'expo-task-manager';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import { prayersAPI } from '../api/prayers';

const PRAYER_NOTIFICATION_TASK = 'PRAYER_NOTIFICATION_TASK';
const PRAYER_TIMES_STORAGE_KEY = 'prayer_times_cache';
const NOTIFICATION_SETTINGS_KEY = 'prayer_notification_settings';

interface PrayerTime {
  name: string;
  time: string;
  adhanTime: string;
  iqamaTime: string;
}

interface NotificationSettings {
  enabled: boolean;
  soundEnabled: boolean;
  vibrationEnabled: boolean;
  preNotificationMinutes: number;
  adhanSound: string;
  prayers: {
    [key: string]: {
      enabled: boolean;
      preAlert: boolean;
      customMessage?: string;
    };
  };
}

export class PrayerNotificationService {
  private static instance: PrayerNotificationService;
  private settings: NotificationSettings | null = null;
  private notificationListener: any = null;
  private responseListener: any = null;

  static getInstance(): PrayerNotificationService {
    if (!PrayerNotificationService.instance) {
      PrayerNotificationService.instance = new PrayerNotificationService();
    }
    return PrayerNotificationService.instance;
  }

  async initialize() {
    // Set notification handler
    Notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowAlert: true,
        shouldPlaySound: true,
        shouldSetBadge: true,
      }),
    });

    // Request permissions
    await this.requestPermissions();

    // Load settings
    await this.loadSettings();

    // Register background task
    await this.registerBackgroundTask();

    // Set up notification listeners
    this.setupListeners();

    // Schedule initial notifications
    await this.schedulePrayerNotifications();
  }

  private async requestPermissions() {
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;

    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }

    if (finalStatus !== 'granted') {
      console.log('Failed to get push token for push notification!');
      return false;
    }

    // Get push token for remote notifications
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('prayer-times', {
        name: 'Prayer Times',
        importance: Notifications.AndroidImportance.MAX,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#059669',
        sound: 'default',
      });

      await Notifications.setNotificationChannelAsync('prayer-alerts', {
        name: 'Prayer Alerts',
        importance: Notifications.AndroidImportance.HIGH,
        vibrationPattern: [0, 500],
        lightColor: '#F59E0B',
        sound: 'default',
      });
    }

    return true;
  }

  private async loadSettings() {
    try {
      const stored = await AsyncStorage.getItem(NOTIFICATION_SETTINGS_KEY);
      if (stored) {
        this.settings = JSON.parse(stored);
      } else {
        // Default settings
        this.settings = {
          enabled: true,
          soundEnabled: true,
          vibrationEnabled: true,
          preNotificationMinutes: 10,
          adhanSound: 'default',
          prayers: {
            fajr: { enabled: true, preAlert: true },
            dhuhr: { enabled: true, preAlert: true },
            asr: { enabled: true, preAlert: true },
            maghrib: { enabled: true, preAlert: true },
            isha: { enabled: true, preAlert: true },
            jumuah: { enabled: true, preAlert: true },
          },
        };
        await this.saveSettings();
      }
    } catch (error) {
      console.error('Error loading notification settings:', error);
    }
  }

  private async saveSettings() {
    if (this.settings) {
      try {
        await AsyncStorage.setItem(
          NOTIFICATION_SETTINGS_KEY,
          JSON.stringify(this.settings)
        );
      } catch (error) {
        console.error('Error saving notification settings:', error);
      }
    }
  }

  async updateSettings(settings: Partial<NotificationSettings>) {
    this.settings = { ...this.settings, ...settings } as NotificationSettings;
    await this.saveSettings();
    await this.schedulePrayerNotifications();
  }

  private setupListeners() {
    // Listener for received notifications
    this.notificationListener = Notifications.addNotificationReceivedListener(
      notification => {
        console.log('Notification received:', notification);
        this.handleNotificationReceived(notification);
      }
    );

    // Listener for user interaction with notifications
    this.responseListener = Notifications.addNotificationResponseReceivedListener(
      response => {
        console.log('Notification response:', response);
        this.handleNotificationResponse(response);
      }
    );
  }

  private async handleNotificationReceived(notification: Notifications.Notification) {
    const { data } = notification.request.content;
    
    if (data?.type === 'prayer_time') {
      // Update app badge with missed prayers count
      const missedPrayers = await this.getMissedPrayersCount();
      await Notifications.setBadgeCountAsync(missedPrayers);
    }
  }

  private async handleNotificationResponse(response: Notifications.NotificationResponse) {
    const { data } = response.notification.request.content;
    
    if (data?.type === 'prayer_time') {
      // Mark prayer as acknowledged
      await this.markPrayerAcknowledged(data.prayer);
      
      // Clear badge if all prayers acknowledged
      const missedPrayers = await this.getMissedPrayersCount();
      if (missedPrayers === 0) {
        await Notifications.setBadgeCountAsync(0);
      }
    }
  }

  async schedulePrayerNotifications() {
    if (!this.settings?.enabled) return;

    // Cancel all existing notifications
    await Notifications.cancelAllScheduledNotificationsAsync();

    try {
      // Get prayer times
      const response = await prayersAPI.getTimes();
      if (!response.success || !response.data) return;

      const prayerTimes = response.data.times;
      
      // Cache prayer times for offline access
      await AsyncStorage.setItem(
        PRAYER_TIMES_STORAGE_KEY,
        JSON.stringify({
          times: prayerTimes,
          date: new Date().toISOString(),
        })
      );

      // Schedule notifications for each prayer
      for (const prayer of prayerTimes) {
        const prayerKey = prayer.name.toLowerCase();
        const prayerSettings = this.settings.prayers[prayerKey];
        
        if (!prayerSettings?.enabled) continue;

        const [hours, minutes] = prayer.time.split(':').map(Number);
        const prayerDate = new Date();
        prayerDate.setHours(hours, minutes, 0, 0);

        // Skip if prayer time has passed
        if (prayerDate <= new Date()) continue;

        // Pre-notification
        if (prayerSettings.preAlert && this.settings.preNotificationMinutes > 0) {
          const preNotifTime = new Date(
            prayerDate.getTime() - this.settings.preNotificationMinutes * 60000
          );

          if (preNotifTime > new Date()) {
            await Notifications.scheduleNotificationAsync({
              content: {
                title: `${prayer.name} in ${this.settings.preNotificationMinutes} minutes`,
                body: prayerSettings.customMessage || 
                      `Get ready for ${prayer.name} prayer. Iqama at ${prayer.iqamaTime}`,
                sound: this.settings.soundEnabled ? 'default' : undefined,
                data: {
                  type: 'prayer_alert',
                  prayer: prayer.name,
                  time: prayer.time,
                },
                categoryIdentifier: 'prayer-alert',
              },
              trigger: {
                date: preNotifTime,
                channelId: 'prayer-alerts',
              },
            });
          }
        }

        // Main notification at prayer time
        await Notifications.scheduleNotificationAsync({
          content: {
            title: `${prayer.name} Prayer Time`,
            body: `It's time for ${prayer.name} prayer. Iqama at ${prayer.iqamaTime}`,
            sound: this.settings.soundEnabled ? this.getAdhanSound() : undefined,
            data: {
              type: 'prayer_time',
              prayer: prayer.name,
              time: prayer.time,
              iqama: prayer.iqamaTime,
            },
            categoryIdentifier: 'prayer-time',
          },
          trigger: {
            date: prayerDate,
            channelId: 'prayer-times',
          },
        });
      }

      console.log('Prayer notifications scheduled successfully');
    } catch (error) {
      console.error('Error scheduling prayer notifications:', error);
      
      // Fallback to cached times if API fails
      await this.scheduleFromCache();
    }
  }

  private async scheduleFromCache() {
    try {
      const cached = await AsyncStorage.getItem(PRAYER_TIMES_STORAGE_KEY);
      if (!cached) return;

      const { times, date } = JSON.parse(cached);
      const cachedDate = new Date(date);
      const today = new Date();

      // Only use cache if it's from today
      if (
        cachedDate.getDate() === today.getDate() &&
        cachedDate.getMonth() === today.getMonth() &&
        cachedDate.getFullYear() === today.getFullYear()
      ) {
        // Schedule using cached times
        for (const prayer of times) {
          // ... same scheduling logic as above
        }
      }
    } catch (error) {
      console.error('Error scheduling from cache:', error);
    }
  }

  private getAdhanSound(): string {
    // Map adhan sound settings to actual sound files
    const sounds: { [key: string]: any } = {
      default: 'default',
      makkah: require('@/assets/sounds/adhan-makkah.mp3'),
      madinah: require('@/assets/sounds/adhan-madinah.mp3'),
    };

    return sounds[this.settings?.adhanSound || 'default'] || 'default';
  }

  private async registerBackgroundTask() {
    try {
      await TaskManager.defineTask(PRAYER_NOTIFICATION_TASK, async () => {
        // This task runs in the background to update prayer times daily
        await this.schedulePrayerNotifications();
        
        return BackgroundFetch.BackgroundFetchResult.NewData;
      });

      await BackgroundFetch.registerTaskAsync(PRAYER_NOTIFICATION_TASK, {
        minimumInterval: 24 * 60 * 60, // 24 hours
        stopOnTerminate: false,
        startOnBoot: true,
      });

      console.log('Background task registered');
    } catch (error) {
      console.error('Error registering background task:', error);
    }
  }

  private async getMissedPrayersCount(): Promise<number> {
    // Implementation to count missed prayers
    // This would check against prayer tracking data
    return 0;
  }

  private async markPrayerAcknowledged(prayerName: string) {
    // Implementation to mark prayer as acknowledged
    try {
      const key = `prayer_ack_${new Date().toDateString()}_${prayerName}`;
      await AsyncStorage.setItem(key, 'true');
    } catch (error) {
      console.error('Error marking prayer acknowledged:', error);
    }
  }

  async testNotification() {
    // Test notification for debugging
    await Notifications.scheduleNotificationAsync({
      content: {
        title: 'Test Prayer Notification',
        body: 'This is a test notification for prayer times',
        sound: 'default',
        data: { type: 'test' },
      },
      trigger: {
        seconds: 5,
      },
    });
  }

  cleanup() {
    // Remove listeners
    if (this.notificationListener) {
      Notifications.removeNotificationSubscription(this.notificationListener);
    }
    if (this.responseListener) {
      Notifications.removeNotificationSubscription(this.responseListener);
    }
  }
}

// Export singleton instance
export const prayerNotifications = PrayerNotificationService.getInstance();