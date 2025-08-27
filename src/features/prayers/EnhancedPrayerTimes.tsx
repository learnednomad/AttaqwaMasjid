import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Switch,
  Alert,
  Platform,
  Dimensions,
  ActivityIndicator,
  Animated,
  Vibration,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Notifications from 'expo-notifications';
import * as Location from 'expo-location';
import * as Calendar from 'expo-calendar';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { LinearGradient } from 'expo-linear-gradient';
import { Audio } from 'expo-av';
import { useAuth } from '@/contexts/AuthContext';
import api from '@/services/api';

const { width: screenWidth } = Dimensions.get('window');

interface PrayerTime {
  name: string;
  time: string;
  adhanTime: string;
  iqamaTime: string;
  isNext: boolean;
  isPassed: boolean;
  remainingTime?: string;
}

interface NotificationSettings {
  enabled: boolean;
  soundEnabled: boolean;
  vibrationEnabled: boolean;
  preNotificationMinutes: number;
  adhanSound: 'default' | 'makkah' | 'madinah' | 'egypt' | 'turkey';
  notificationText: 'simple' | 'detailed' | 'custom';
  customText?: string;
}

interface PrayerSettings {
  fajr: NotificationSettings;
  dhuhr: NotificationSettings;
  asr: NotificationSettings;
  maghrib: NotificationSettings;
  isha: NotificationSettings;
  jumuah: NotificationSettings;
  tahajjud: NotificationSettings;
  sunrise: NotificationSettings;
}

const DEFAULT_NOTIFICATION_SETTINGS: NotificationSettings = {
  enabled: true,
  soundEnabled: true,
  vibrationEnabled: true,
  preNotificationMinutes: 10,
  adhanSound: 'default',
  notificationText: 'simple',
};

export const EnhancedPrayerTimes: React.FC = () => {
  const { user } = useAuth();
  const [prayerTimes, setPrayerTimes] = useState<PrayerTime[]>([]);
  const [settings, setSettings] = useState<PrayerSettings>({
    fajr: { ...DEFAULT_NOTIFICATION_SETTINGS },
    dhuhr: { ...DEFAULT_NOTIFICATION_SETTINGS },
    asr: { ...DEFAULT_NOTIFICATION_SETTINGS },
    maghrib: { ...DEFAULT_NOTIFICATION_SETTINGS },
    isha: { ...DEFAULT_NOTIFICATION_SETTINGS },
    jumuah: { ...DEFAULT_NOTIFICATION_SETTINGS, enabled: false },
    tahajjud: { ...DEFAULT_NOTIFICATION_SETTINGS, enabled: false },
    sunrise: { ...DEFAULT_NOTIFICATION_SETTINGS, enabled: false, soundEnabled: false },
  });
  const [location, setLocation] = useState<Location.LocationObject | null>(null);
  const [calculationMethod, setCalculationMethod] = useState<string>('ISNA');
  const [isLoading, setIsLoading] = useState(true);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [nextPrayer, setNextPrayer] = useState<PrayerTime | null>(null);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [selectedPrayer, setSelectedPrayer] = useState<string | null>(null);
  const [qiblaDirection, setQiblaDirection] = useState<number>(0);
  const [hijriDate, setHijriDate] = useState<string>('');
  const [isJumuahDay, setIsJumuahDay] = useState(false);

  const animatedValue = useRef(new Animated.Value(0)).current;
  const soundObject = useRef<Audio.Sound | null>(null);

  const calculationMethods = [
    { id: 'ISNA', name: 'Islamic Society of North America' },
    { id: 'MWL', name: 'Muslim World League' },
    { id: 'Egypt', name: 'Egyptian General Authority' },
    { id: 'Makkah', name: 'Umm al-Qura, Makkah' },
    { id: 'Karachi', name: 'University of Islamic Sciences, Karachi' },
    { id: 'Tehran', name: 'Institute of Geophysics, Tehran' },
  ];

  const adhanSounds = [
    { id: 'default', name: 'Default' },
    { id: 'makkah', name: 'Makkah' },
    { id: 'madinah', name: 'Madinah' },
    { id: 'egypt', name: 'Egypt' },
    { id: 'turkey', name: 'Turkey' },
  ];

  useEffect(() => {
    initializeApp();
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (prayerTimes.length > 0) {
      updateNextPrayer();
      scheduleNotifications();
    }
  }, [prayerTimes, currentTime]);

  useEffect(() => {
    // Animate prayer time cards
    Animated.loop(
      Animated.sequence([
        Animated.timing(animatedValue, {
          toValue: 1,
          duration: 2000,
          useNativeDriver: true,
        }),
        Animated.timing(animatedValue, {
          toValue: 0,
          duration: 2000,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  const initializeApp = async () => {
    await requestPermissions();
    await loadSettings();
    await getLocation();
    await fetchPrayerTimes();
    calculateQiblaDirection();
    updateHijriDate();
    checkJumuahDay();
  };

  const requestPermissions = async () => {
    // Request notification permissions
    const { status: notificationStatus } = await Notifications.requestPermissionsAsync();
    if (notificationStatus !== 'granted') {
      Alert.alert(
        'Notification Permission',
        'Please enable notifications to receive prayer time reminders'
      );
    }

    // Request location permissions
    const { status: locationStatus } = await Location.requestForegroundPermissionsAsync();
    if (locationStatus !== 'granted') {
      Alert.alert(
        'Location Permission',
        'Please enable location to get accurate prayer times for your area'
      );
    }

    // Request calendar permissions (optional)
    const { status: calendarStatus } = await Calendar.requestCalendarPermissionsAsync();
    if (calendarStatus === 'granted') {
      await createPrayerCalendar();
    }
  };

  const loadSettings = async () => {
    try {
      const savedSettings = await AsyncStorage.getItem('prayerSettings');
      const savedMethod = await AsyncStorage.getItem('calculationMethod');
      
      if (savedSettings) {
        setSettings(JSON.parse(savedSettings));
      }
      if (savedMethod) {
        setCalculationMethod(savedMethod);
      }
    } catch (error) {
      console.error('Error loading settings:', error);
    }
  };

  const saveSettings = async (newSettings: PrayerSettings) => {
    try {
      await AsyncStorage.setItem('prayerSettings', JSON.stringify(newSettings));
      setSettings(newSettings);
      scheduleNotifications();
    } catch (error) {
      console.error('Error saving settings:', error);
    }
  };

  const getLocation = async () => {
    try {
      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });
      setLocation(location);
    } catch (error) {
      console.error('Error getting location:', error);
      // Use default location (Masjid location)
      setLocation({
        coords: {
          latitude: 40.7128,
          longitude: -74.0060,
          altitude: 0,
          accuracy: 0,
          altitudeAccuracy: 0,
          heading: 0,
          speed: 0,
        },
        timestamp: Date.now(),
      });
    }
  };

  const fetchPrayerTimes = async () => {
    setIsLoading(true);
    try {
      const response = await api.get('/prayers/times', {
        params: {
          latitude: location?.coords.latitude || 40.7128,
          longitude: location?.coords.longitude || -74.0060,
          method: calculationMethod,
        },
      });

      const times: PrayerTime[] = [
        {
          name: 'Fajr',
          time: response.data.fajr,
          adhanTime: response.data.fajr,
          iqamaTime: addMinutes(response.data.fajr, 15),
          isNext: false,
          isPassed: false,
        },
        {
          name: 'Sunrise',
          time: response.data.sunrise,
          adhanTime: response.data.sunrise,
          iqamaTime: response.data.sunrise,
          isNext: false,
          isPassed: false,
        },
        {
          name: 'Dhuhr',
          time: response.data.dhuhr,
          adhanTime: response.data.dhuhr,
          iqamaTime: addMinutes(response.data.dhuhr, 10),
          isNext: false,
          isPassed: false,
        },
        {
          name: 'Asr',
          time: response.data.asr,
          adhanTime: response.data.asr,
          iqamaTime: addMinutes(response.data.asr, 10),
          isNext: false,
          isPassed: false,
        },
        {
          name: 'Maghrib',
          time: response.data.maghrib,
          adhanTime: response.data.maghrib,
          iqamaTime: addMinutes(response.data.maghrib, 5),
          isNext: false,
          isPassed: false,
        },
        {
          name: 'Isha',
          time: response.data.isha,
          adhanTime: response.data.isha,
          iqamaTime: addMinutes(response.data.isha, 10),
          isNext: false,
          isPassed: false,
        },
      ];

      setPrayerTimes(times);
    } catch (error) {
      console.error('Error fetching prayer times:', error);
      // Use offline cached times
      loadOfflinePrayerTimes();
    } finally {
      setIsLoading(false);
    }
  };

  const loadOfflinePrayerTimes = async () => {
    try {
      const cachedTimes = await AsyncStorage.getItem('cachedPrayerTimes');
      if (cachedTimes) {
        setPrayerTimes(JSON.parse(cachedTimes));
      }
    } catch (error) {
      console.error('Error loading offline times:', error);
    }
  };

  const updateNextPrayer = () => {
    const now = currentTime;
    const currentMinutes = now.getHours() * 60 + now.getMinutes();

    let nextPrayerFound = false;
    const updatedTimes = prayerTimes.map(prayer => {
      const [hours, minutes] = prayer.time.split(':').map(Number);
      const prayerMinutes = hours * 60 + minutes;
      
      const isPassed = currentMinutes > prayerMinutes;
      const isNext = !nextPrayerFound && !isPassed && prayer.name !== 'Sunrise';
      
      if (isNext) {
        nextPrayerFound = true;
        setNextPrayer(prayer);
        
        // Calculate remaining time
        const remaining = prayerMinutes - currentMinutes;
        const remainingHours = Math.floor(remaining / 60);
        const remainingMinutes = remaining % 60;
        prayer.remainingTime = `${remainingHours}h ${remainingMinutes}m`;
      }
      
      return {
        ...prayer,
        isPassed,
        isNext,
      };
    });

    setPrayerTimes(updatedTimes);
  };

  const calculateQiblaDirection = () => {
    if (!location) return;

    const lat1 = location.coords.latitude * Math.PI / 180;
    const lon1 = location.coords.longitude * Math.PI / 180;
    const lat2 = 21.4225 * Math.PI / 180; // Kaaba latitude
    const lon2 = 39.8262 * Math.PI / 180; // Kaaba longitude

    const dLon = lon2 - lon1;
    const y = Math.sin(dLon) * Math.cos(lat2);
    const x = Math.cos(lat1) * Math.sin(lat2) - Math.sin(lat1) * Math.cos(lat2) * Math.cos(dLon);
    
    let bearing = Math.atan2(y, x) * 180 / Math.PI;
    bearing = (bearing + 360) % 360;
    
    setQiblaDirection(Math.round(bearing));
  };

  const updateHijriDate = () => {
    // Simple Hijri date calculation (would use proper Islamic calendar library in production)
    const today = new Date();
    const hijriMonths = [
      'Muharram', 'Safar', 'Rabi al-Awwal', 'Rabi al-Thani',
      'Jumada al-Awwal', 'Jumada al-Thani', 'Rajab', 'Shaban',
      'Ramadan', 'Shawwal', 'Dhul Qadah', 'Dhul Hijjah'
    ];
    
    // Simplified calculation
    const hijriYear = 1446; // Would calculate properly
    const hijriMonth = hijriMonths[today.getMonth()];
    const hijriDay = today.getDate();
    
    setHijriDate(`${hijriDay} ${hijriMonth} ${hijriYear}`);
  };

  const checkJumuahDay = () => {
    const today = new Date();
    setIsJumuahDay(today.getDay() === 5); // Friday
  };

  const scheduleNotifications = async () => {
    // Cancel all existing notifications
    await Notifications.cancelAllScheduledNotificationsAsync();

    for (const prayer of prayerTimes) {
      const prayerKey = prayer.name.toLowerCase() as keyof PrayerSettings;
      const prayerSettings = settings[prayerKey];
      
      if (!prayerSettings?.enabled) continue;

      const [hours, minutes] = prayer.time.split(':').map(Number);
      const prayerDate = new Date();
      prayerDate.setHours(hours, minutes, 0, 0);

      // Pre-notification
      if (prayerSettings.preNotificationMinutes > 0) {
        const preNotifDate = new Date(prayerDate.getTime() - prayerSettings.preNotificationMinutes * 60000);
        
        if (preNotifDate > new Date()) {
          await Notifications.scheduleNotificationAsync({
            content: {
              title: `${prayer.name} in ${prayerSettings.preNotificationMinutes} minutes`,
              body: getNotificationText(prayer, prayerSettings, 'pre'),
              sound: prayerSettings.soundEnabled,
              vibrate: prayerSettings.vibrationEnabled ? [0, 250, 250, 250] : undefined,
            },
            trigger: preNotifDate,
          });
        }
      }

      // Main notification
      if (prayerDate > new Date()) {
        await Notifications.scheduleNotificationAsync({
          content: {
            title: `${prayer.name} Time`,
            body: getNotificationText(prayer, prayerSettings, 'main'),
            sound: prayerSettings.soundEnabled,
            vibrate: prayerSettings.vibrationEnabled ? [0, 250, 250, 250] : undefined,
          },
          trigger: prayerDate,
        });
      }
    }
  };

  const getNotificationText = (
    prayer: PrayerTime,
    settings: NotificationSettings,
    type: 'pre' | 'main'
  ): string => {
    if (settings.customText) {
      return settings.customText;
    }

    switch (settings.notificationText) {
      case 'detailed':
        return type === 'pre'
          ? `Get ready for ${prayer.name} prayer. Adhan at ${prayer.adhanTime}, Iqama at ${prayer.iqamaTime}`
          : `It's time for ${prayer.name} prayer. Iqama in 10 minutes at ${prayer.iqamaTime}`;
      case 'simple':
      default:
        return type === 'pre'
          ? `${prayer.name} prayer coming up`
          : `Time for ${prayer.name} prayer`;
    }
  };

  const playAdhan = async (soundType: string) => {
    try {
      if (soundObject.current) {
        await soundObject.current.unloadAsync();
      }

      const { sound } = await Audio.Sound.createAsync(
        getAdhanSound(soundType),
        { shouldPlay: true }
      );
      
      soundObject.current = sound;
      await sound.playAsync();
    } catch (error) {
      console.error('Error playing adhan:', error);
    }
  };

  const getAdhanSound = (soundType: string) => {
    // Map sound types to audio files
    const sounds = {
      default: require('@/assets/sounds/adhan-default.mp3'),
      makkah: require('@/assets/sounds/adhan-makkah.mp3'),
      madinah: require('@/assets/sounds/adhan-madinah.mp3'),
      egypt: require('@/assets/sounds/adhan-egypt.mp3'),
      turkey: require('@/assets/sounds/adhan-turkey.mp3'),
    };
    
    return sounds[soundType] || sounds.default;
  };

  const createPrayerCalendar = async () => {
    try {
      const calendars = await Calendar.getCalendarsAsync(Calendar.EntityTypes.EVENT);
      let prayerCalendar = calendars.find(cal => cal.title === 'Prayer Times');
      
      if (!prayerCalendar) {
        const defaultCalendarSource = Platform.OS === 'ios'
          ? calendars.find(cal => cal.source.name === 'iCloud')?.source
          : { isLocalAccount: true, name: 'Prayer Times', type: '' };

        const calendarId = await Calendar.createCalendarAsync({
          title: 'Prayer Times',
          color: '#059669',
          entityType: Calendar.EntityTypes.EVENT,
          sourceId: defaultCalendarSource?.id,
          source: defaultCalendarSource,
          name: 'Prayer Times',
          ownerAccount: 'personal',
          accessLevel: Calendar.CalendarAccessLevel.OWNER,
        });

        prayerCalendar = await Calendar.getCalendarAsync(calendarId);
      }

      // Add prayer times as calendar events
      for (const prayer of prayerTimes) {
        const [hours, minutes] = prayer.time.split(':').map(Number);
        const startDate = new Date();
        startDate.setHours(hours, minutes, 0, 0);
        
        const endDate = new Date(startDate.getTime() + 30 * 60000); // 30 minutes duration

        await Calendar.createEventAsync(prayerCalendar.id, {
          title: `${prayer.name} Prayer`,
          startDate,
          endDate,
          notes: `Iqama at ${prayer.iqamaTime}`,
          alarms: [{ relativeOffset: -10 }], // 10 minutes before
        });
      }
    } catch (error) {
      console.error('Error creating prayer calendar:', error);
    }
  };

  const addMinutes = (time: string, minutes: number): string => {
    const [hours, mins] = time.split(':').map(Number);
    const date = new Date();
    date.setHours(hours, mins + minutes);
    return `${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`;
  };

  const renderPrayerCard = (prayer: PrayerTime) => {
    const animatedStyle = prayer.isNext ? {
      transform: [
        {
          scale: animatedValue.interpolate({
            inputRange: [0, 1],
            outputRange: [1, 1.05],
          }),
        },
      ],
    } : {};

    return (
      <Animated.View key={prayer.name} style={animatedStyle}>
        <TouchableOpacity
          style={[
            styles.prayerCard,
            prayer.isNext && styles.nextPrayerCard,
            prayer.isPassed && styles.passedPrayerCard,
          ]}
          onPress={() => {
            setSelectedPrayer(prayer.name.toLowerCase());
            setIsSettingsOpen(true);
          }}
        >
          <LinearGradient
            colors={
              prayer.isNext
                ? ['#059669', '#047857']
                : prayer.isPassed
                ? ['#E5E7EB', '#D1D5DB']
                : ['#FFFFFF', '#F9FAFB']
            }
            style={styles.prayerGradient}
          >
            <View style={styles.prayerHeader}>
              <Text style={[
                styles.prayerName,
                prayer.isNext && styles.nextPrayerName,
                prayer.isPassed && styles.passedPrayerName,
              ]}>
                {prayer.name}
              </Text>
              {prayer.isNext && (
                <View style={styles.nextBadge}>
                  <Text style={styles.nextBadgeText}>NEXT</Text>
                </View>
              )}
            </View>

            <View style={styles.prayerTimes}>
              <View style={styles.timeColumn}>
                <Text style={[styles.timeLabel, prayer.isNext && styles.nextTimeLabel]}>
                  Adhan
                </Text>
                <Text style={[
                  styles.timeValue,
                  prayer.isNext && styles.nextTimeValue,
                  prayer.isPassed && styles.passedTimeValue,
                ]}>
                  {prayer.adhanTime}
                </Text>
              </View>

              <View style={styles.timeDivider} />

              <View style={styles.timeColumn}>
                <Text style={[styles.timeLabel, prayer.isNext && styles.nextTimeLabel]}>
                  Iqama
                </Text>
                <Text style={[
                  styles.timeValue,
                  prayer.isNext && styles.nextTimeValue,
                  prayer.isPassed && styles.passedTimeValue,
                ]}>
                  {prayer.iqamaTime}
                </Text>
              </View>
            </View>

            {prayer.isNext && prayer.remainingTime && (
              <View style={styles.remainingTime}>
                <Ionicons name="time" size={16} color="#FFFFFF" />
                <Text style={styles.remainingTimeText}>
                  {prayer.remainingTime} remaining
                </Text>
              </View>
            )}
          </LinearGradient>
        </TouchableOpacity>
      </Animated.View>
    );
  };

  return (
    <View style={styles.container}>
      {/* Header with Hijri Date */}
      <LinearGradient
        colors={['#059669', '#047857']}
        style={styles.header}
      >
        <View style={styles.headerContent}>
          <View>
            <Text style={styles.hijriDate}>{hijriDate}</Text>
            <Text style={styles.gregorianDate}>
              {currentTime.toLocaleDateString('en-US', {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric',
              })}
            </Text>
          </View>
          
          <TouchableOpacity
            style={styles.settingsButton}
            onPress={() => setIsSettingsOpen(true)}
          >
            <Ionicons name="settings" size={24} color="#FFFFFF" />
          </TouchableOpacity>
        </View>

        {/* Current Time Display */}
        <View style={styles.currentTimeContainer}>
          <Text style={styles.currentTime}>
            {currentTime.toLocaleTimeString('en-US', {
              hour: '2-digit',
              minute: '2-digit',
              second: '2-digit',
            })}
          </Text>
          {nextPrayer && (
            <Text style={styles.nextPrayerInfo}>
              Next: {nextPrayer.name} in {nextPrayer.remainingTime}
            </Text>
          )}
        </View>

        {/* Qibla Direction */}
        <View style={styles.qiblaContainer}>
          <Ionicons name="compass" size={20} color="#FFFFFF" />
          <Text style={styles.qiblaText}>
            Qibla: {qiblaDirection}° from North
          </Text>
        </View>
      </LinearGradient>

      {/* Special Day Notifications */}
      {isJumuahDay && (
        <View style={styles.specialDayBanner}>
          <Ionicons name="notifications" size={20} color="#059669" />
          <Text style={styles.specialDayText}>
            Jumuah Prayer Today at 1:30 PM
          </Text>
        </View>
      )}

      {/* Prayer Times List */}
      <ScrollView style={styles.prayerList} showsVerticalScrollIndicator={false}>
        {isLoading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#059669" />
            <Text style={styles.loadingText}>Loading prayer times...</Text>
          </View>
        ) : (
          <>
            {prayerTimes.map(renderPrayerCard)}
            
            {/* Additional Prayer Options */}
            <View style={styles.additionalPrayers}>
              <TouchableOpacity style={styles.additionalPrayerCard}>
                <Ionicons name="moon" size={24} color="#059669" />
                <Text style={styles.additionalPrayerText}>Tahajjud</Text>
                <Switch
                  value={settings.tahajjud.enabled}
                  onValueChange={(value) => {
                    const newSettings = { ...settings };
                    newSettings.tahajjud.enabled = value;
                    saveSettings(newSettings);
                  }}
                  trackColor={{ false: '#D1D5DB', true: '#059669' }}
                />
              </TouchableOpacity>
            </View>
          </>
        )}
      </ScrollView>

      {/* Quick Actions */}
      <View style={styles.quickActions}>
        <TouchableOpacity
          style={styles.quickActionButton}
          onPress={() => playAdhan('default')}
        >
          <Ionicons name="volume-high" size={24} color="#059669" />
          <Text style={styles.quickActionText}>Play Adhan</Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={styles.quickActionButton}
          onPress={() => Alert.alert('Qibla Compass', 'Opening Qibla compass...')}
        >
          <Ionicons name="compass" size={24} color="#059669" />
          <Text style={styles.quickActionText}>Qibla</Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={styles.quickActionButton}
          onPress={() => Alert.alert('Tasbeeh Counter', 'Opening Tasbeeh counter...')}
        >
          <Ionicons name="refresh-circle" size={24} color="#059669" />
          <Text style={styles.quickActionText}>Tasbeeh</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = {
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  header: {
    paddingTop: 44,
    paddingHorizontal: 16,
    paddingBottom: 20,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  hijriDate: {
    fontSize: 20,
    fontWeight: '600',
    color: '#FFFFFF',
    fontFamily: Platform.OS === 'ios' ? 'System' : 'Roboto',
  },
  gregorianDate: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.9)',
    marginTop: 4,
  },
  settingsButton: {
    padding: 8,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 20,
  },
  currentTimeContainer: {
    alignItems: 'center',
    marginTop: 20,
  },
  currentTime: {
    fontSize: 48,
    fontWeight: '300',
    color: '#FFFFFF',
    fontVariant: ['tabular-nums'],
  },
  nextPrayerInfo: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.9)',
    marginTop: 8,
  },
  qiblaContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 16,
    gap: 8,
  },
  qiblaText: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.9)',
  },
  specialDayBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F0FDF4',
    padding: 12,
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 8,
    gap: 8,
  },
  specialDayText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#059669',
  },
  prayerList: {
    flex: 1,
    padding: 16,
  },
  prayerCard: {
    marginBottom: 12,
    borderRadius: 16,
    overflow: 'hidden',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  nextPrayerCard: {
    elevation: 8,
    shadowOpacity: 0.2,
    shadowRadius: 8,
  },
  passedPrayerCard: {
    opacity: 0.6,
  },
  prayerGradient: {
    padding: 16,
  },
  prayerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  prayerName: {
    fontSize: 20,
    fontWeight: '600',
    color: '#111827',
  },
  nextPrayerName: {
    color: '#FFFFFF',
  },
  passedPrayerName: {
    color: '#6B7280',
  },
  nextBadge: {
    backgroundColor: 'rgba(255,255,255,0.3)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  nextBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  prayerTimes: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  timeColumn: {
    flex: 1,
    alignItems: 'center',
  },
  timeDivider: {
    width: 1,
    height: 40,
    backgroundColor: 'rgba(0,0,0,0.1)',
    marginHorizontal: 16,
  },
  timeLabel: {
    fontSize: 12,
    color: '#6B7280',
    marginBottom: 4,
  },
  nextTimeLabel: {
    color: 'rgba(255,255,255,0.8)',
  },
  timeValue: {
    fontSize: 24,
    fontWeight: '600',
    color: '#111827',
    fontVariant: ['tabular-nums'],
  },
  nextTimeValue: {
    color: '#FFFFFF',
  },
  passedTimeValue: {
    color: '#9CA3AF',
  },
  remainingTime: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.2)',
    gap: 6,
  },
  remainingTimeText: {
    fontSize: 14,
    color: '#FFFFFF',
    fontWeight: '500',
  },
  additionalPrayers: {
    marginTop: 20,
  },
  additionalPrayerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    gap: 12,
  },
  additionalPrayerText: {
    flex: 1,
    fontSize: 16,
    fontWeight: '500',
    color: '#111827',
  },
  quickActions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    padding: 16,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  quickActionButton: {
    alignItems: 'center',
    gap: 4,
  },
  quickActionText: {
    fontSize: 12,
    color: '#6B7280',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 100,
  },
  loadingText: {
    fontSize: 16,
    color: '#6B7280',
    marginTop: 12,
  },
};