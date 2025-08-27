import { api } from './index';

export interface PrayerTime {
  name: string;
  time: string;
  adhanTime: string;
  iqamaTime: string;
}

export interface PrayerTimesResponse {
  data: {
    date: string;
    fajr: string;
    sunrise: string;
    dhuhr: string;
    asr: string;
    maghrib: string;
    isha: string;
    qibla: number;
    hijriDate?: string;
    islamicDate?: {
      day: number;
      month: number;
      year: number;
      monthName: string;
      formatted: string;
    };
    location?: {
      latitude: number;
      longitude: number;
      city?: string;
      country?: string;
    };
    source: 'aladhan' | 'islamicfinder' | 'local' | 'manual' | 'offline';
    method: string;
    prayers?: PrayerTime[];
  };
  success: boolean;
  cached?: boolean;
  fallbackUsed?: boolean;
  responseTime?: number;
  timestamp: string;
}

export interface PrayerSettings {
  calculationMethod: string;
  adjustments: {
    fajr: number;
    dhuhr: number;
    asr: number;
    maghrib: number;
    isha: number;
  };
  notifications: {
    [key: string]: {
      enabled: boolean;
      soundEnabled: boolean;
      preNotificationMinutes: number;
    };
  };
}

export interface QiblaInfo {
  direction: number;
  distance: number;
  city?: string;
  country?: string;
  latitude: number;
  longitude: number;
  qiblaDirection: number;
  compassBearing: number;
  distanceToKaaba?: number;
}

export const prayersAPI = {
  // Get prayer times for a specific date and location - Enhanced with fallback awareness
  async getTimes(latitude?: number, longitude?: number, date?: string): Promise<PrayerTimesResponse> {
    const params = new URLSearchParams();
    if (latitude) params.append('latitude', latitude.toString());
    if (longitude) params.append('longitude', longitude.toString());
    if (date) params.append('date', date);

    return api.get<PrayerTimesResponse>(`/prayer-times?${params}`, {
      cacheKey: `prayer-times-${date || 'today'}-${latitude}-${longitude}`,
      cacheDuration: 3600000, // 1 hour
      headers: {
        'X-Islamic-App': 'AttaqwaMasjid',
        'X-Request-Context': 'mobile-prayer-times',
        'User-Agent': 'AttaqwaMasjid-Mobile/1.0'
      }
    });
  },

  // Get monthly prayer times - Enhanced endpoint
  async getMonthlyTimes(year: number, month: number, latitude?: number, longitude?: number) {
    const params = new URLSearchParams();
    const monthStr = `${year}-${month.toString().padStart(2, '0')}`;
    params.append('month', monthStr);
    if (latitude) params.append('latitude', latitude.toString());
    if (longitude) params.append('longitude', longitude.toString());

    return api.get<{
      data: PrayerTimesResponse['data'][];
      success: boolean;
      month: string;
      totalDays: number;
      successfulDays: number;
      timestamp: string;
    }>(`/prayer-times/month?${params}`, {
      cacheKey: `prayer-times-month-${year}-${month}`,
      cacheDuration: 86400000, // 24 hours
    });
  },

  // Get Qibla direction - Enhanced with distance calculation
  async getQiblaDirection(latitude: number, longitude: number) {
    return api.get<{ data: QiblaInfo; success: boolean; timestamp: string }>(
      `/prayer-times/qibla?latitude=${latitude}&longitude=${longitude}`, 
      {
        cacheKey: `qibla-${latitude.toFixed(4)}-${longitude.toFixed(4)}`,
        cacheDuration: 604800000, // 7 days
      }
    );
  },

  // Get prayer settings
  async getSettings() {
    return api.get<PrayerSettings>('/prayer-times/settings', {
      requiresAuth: true,
      cacheKey: 'prayer-settings',
      cacheDuration: 86400000, // 24 hours
    });
  },

  // Update prayer settings
  async updateSettings(settings: Partial<PrayerSettings>) {
    return api.put<{ success: boolean }>('/prayer-times/settings', settings, {
      requiresAuth: true,
    });
  },

  // Get Hijri date - Enhanced with Islamic calendar
  async getHijriDate(date?: string) {
    const params = date ? `?date=${date}` : '';
    return api.get<{ 
      data: {
        gregorianDate: string;
        islamicDate: {
          day: number;
          month: number;
          year: number;
          monthName: string;
          formatted: string;
        };
        adjustment?: number;
      };
      success: boolean;
      timestamp: string;
    }>(`/prayer-times/islamic-date${params}`, {
      cacheKey: `hijri-${date || 'today'}`,
      cacheDuration: 43200000, // 12 hours
    });
  },

  // Get special Islamic dates
  async getIslamicDates(year?: number) {
    const params = year ? `?year=${year}` : '';
    return api.get<{ dates: Array<{ date: string; event: string; type: string }> }>(
      `/prayer-times/islamic-dates${params}`,
      {
        cacheKey: `islamic-dates-${year || 'current'}`,
        cacheDuration: 604800000, // 7 days
      }
    );
  },

  // Schedule prayer notifications
  async scheduleNotifications(settings: any) {
    return api.post<{ scheduled: number }>('/prayer-times/notifications/schedule', settings, {
      requiresAuth: true,
    });
  },

  // Get prayer statistics
  async getStatistics(startDate?: string, endDate?: string) {
    const params = new URLSearchParams();
    if (startDate) params.append('start', startDate);
    if (endDate) params.append('end', endDate);

    return api.get<{
      attended: number;
      missed: number;
      onTime: number;
      streak: number;
    }>(`/prayer-times/statistics?${params}`, {
      requiresAuth: true,
      cacheKey: 'prayer-statistics',
      cacheDuration: 3600000, // 1 hour
    });
  },

  // Mark prayer as completed
  async markPrayerComplete(prayer: string, timestamp: string) {
    return api.post<{ success: boolean }>('/prayer-times/mark-complete', {
      prayer,
      timestamp,
    }, {
      requiresAuth: true,
    });
  },

  // Get weekly prayer times
  async getWeeklyTimes(latitude?: number, longitude?: number) {
    const params = new URLSearchParams();
    if (latitude) params.append('latitude', latitude.toString());
    if (longitude) params.append('longitude', longitude.toString());

    return api.get<{
      data: PrayerTimesResponse['data'][];
      success: boolean;
      totalDays: number;
      successfulDays: number;
      timestamp: string;
    }>(`/prayer-times/week?${params}`, {
      cacheKey: 'prayer-times-week',
      cacheDuration: 7200000, // 2 hours
    });
  },

  // Get next prayer information
  async getNextPrayer(latitude?: number, longitude?: number) {
    const params = new URLSearchParams();
    if (latitude) params.append('latitude', latitude.toString());
    if (longitude) params.append('longitude', longitude.toString());

    return api.get<{
      data: {
        currentTime: string;
        currentDate: string;
        nextPrayer: {
          name: string;
          time: string;
          date?: string;
          passed: boolean;
        };
        allPrayersToday: Array<{
          name: string;
          time: string;
          passed: boolean;
        }>;
        location: any;
        islamicDate: any;
      };
      success: boolean;
      timestamp: string;
    }>(`/prayer-times/next-prayer?${params}`, {
      cacheKey: 'next-prayer',
      cacheDuration: 300000, // 5 minutes
    });
  },

  // Check system health - Mobile monitoring
  async getSystemHealth() {
    return api.get<{
      status: 'healthy' | 'degraded';
      service: string;
      systemStats: any;
      serviceHealth: Array<{
        service: string;
        healthy: boolean;
        lastChecked: string;
        consecutiveFailures: number;
        responseTime?: number;
      }>;
      fallbackLayers: string[];
      features: string[];
      uptime: string;
      timestamp: string;
    }>('/prayer-times/health', {
      cacheKey: 'system-health',
      cacheDuration: 60000, // 1 minute
    });
  },

  // Get system reliability information for mobile display
  async getReliabilityInfo() {
    try {
      const healthResponse = await this.getSystemHealth();
      
      const totalServices = healthResponse.data.serviceHealth.length;
      const healthyServices = healthResponse.data.serviceHealth.filter(s => s.healthy).length;
      const reliability = Math.round((healthyServices / totalServices) * 100);
      
      const avgResponseTime = healthResponse.data.serviceHealth
        .filter(s => s.responseTime)
        .reduce((sum, s, i, arr) => sum + (s.responseTime || 0) / arr.length, 0);

      return {
        success: true,
        data: {
          reliability: `${reliability}%`,
          status: healthResponse.data.status,
          availableServices: `${healthyServices}/${totalServices}`,
          averageResponseTime: Math.round(avgResponseTime) + 'ms',
          fallbackCapable: healthResponse.data.fallbackLayers.length >= 3,
          offlineSupport: healthResponse.data.features.includes('offline-support'),
          uptime: healthResponse.data.uptime,
          lastChecked: healthResponse.data.timestamp
        }
      };
    } catch (error) {
      return {
        success: false,
        error: 'Unable to check system reliability',
        data: {
          reliability: 'Unknown',
          status: 'unknown' as const,
          availableServices: '0/0',
          averageResponseTime: 'N/A',
          fallbackCapable: false,
          offlineSupport: true, // Assume local capability
          uptime: 'N/A',
          lastChecked: new Date().toISOString()
        }
      };
    }
  },

  // Compatibility test for mobile API consumption
  async testMobileCompatibility(latitude?: number, longitude?: number) {
    const testResults: Array<{
      test: string;
      status: 'pass' | 'fail' | 'warning';
      message: string;
      responseTime?: number;
    }> = [];

    const startTime = Date.now();
    
    try {
      // Test basic prayer times retrieval
      const prayerResponse = await this.getTimes(latitude, longitude);
      const prayerTime = Date.now() - startTime;
      
      if (prayerResponse.success && prayerResponse.data) {
        testResults.push({
          test: 'Prayer Times API',
          status: 'pass',
          message: `Successfully retrieved prayer times (Source: ${prayerResponse.data.source})`,
          responseTime: prayerTime
        });

        // Check if fallback was used
        if (prayerResponse.fallbackUsed) {
          testResults.push({
            test: 'Fallback System',
            status: 'warning',
            message: `Fallback system was used (${prayerResponse.data.source})`,
            responseTime: prayerTime
          });
        }

        // Validate mobile-specific data structure
        if (prayerResponse.data.prayers && Array.isArray(prayerResponse.data.prayers)) {
          testResults.push({
            test: 'Mobile Data Format',
            status: 'pass',
            message: 'Mobile-optimized prayer format available'
          });
        } else {
          testResults.push({
            test: 'Mobile Data Format',
            status: 'warning',
            message: 'Mobile prayer format not available, using basic format'
          });
        }
      } else {
        testResults.push({
          test: 'Prayer Times API',
          status: 'fail',
          message: 'Failed to retrieve prayer times',
          responseTime: prayerTime
        });
      }

      // Test Qibla direction
      if (latitude && longitude) {
        const qiblaStart = Date.now();
        const qiblaResponse = await this.getQiblaDirection(latitude, longitude);
        const qiblaTime = Date.now() - qiblaStart;
        
        if (qiblaResponse.success && qiblaResponse.data) {
          testResults.push({
            test: 'Qibla Direction',
            status: 'pass',
            message: `Qibla direction: ${qiblaResponse.data.qiblaDirection.toFixed(1)}°`,
            responseTime: qiblaTime
          });
        } else {
          testResults.push({
            test: 'Qibla Direction',
            status: 'fail',
            message: 'Failed to get Qibla direction',
            responseTime: qiblaTime
          });
        }
      }

      // Test Islamic date
      const hijriStart = Date.now();
      const hijriResponse = await this.getHijriDate();
      const hijriTime = Date.now() - hijriStart;
      
      if (hijriResponse.success && hijriResponse.data) {
        testResults.push({
          test: 'Islamic Calendar',
          status: 'pass',
          message: `Islamic date: ${hijriResponse.data.islamicDate.formatted}`,
          responseTime: hijriTime
        });
      } else {
        testResults.push({
          test: 'Islamic Calendar',
          status: 'fail',
          message: 'Failed to get Islamic date',
          responseTime: hijriTime
        });
      }

      // Test system health
      const healthStart = Date.now();
      const healthResponse = await this.getSystemHealth();
      const healthTime = Date.now() - healthStart;
      
      if (healthResponse.status === 'healthy') {
        testResults.push({
          test: 'System Health',
          status: 'pass',
          message: 'All systems operational',
          responseTime: healthTime
        });
      } else if (healthResponse.status === 'degraded') {
        testResults.push({
          test: 'System Health',
          status: 'warning',
          message: 'System degraded but functional',
          responseTime: healthTime
        });
      } else {
        testResults.push({
          test: 'System Health',
          status: 'fail',
          message: 'System health check failed',
          responseTime: healthTime
        });
      }

      const totalTime = Date.now() - startTime;
      const passed = testResults.filter(t => t.status === 'pass').length;
      const warnings = testResults.filter(t => t.status === 'warning').length;
      const failed = testResults.filter(t => t.status === 'fail').length;
      
      return {
        success: true,
        data: {
          summary: {
            totalTests: testResults.length,
            passed,
            warnings,
            failed,
            overallStatus: failed > 0 ? 'degraded' : warnings > 0 ? 'functional' : 'optimal',
            totalTime: `${totalTime}ms`,
            averageResponseTime: `${Math.round(totalTime / testResults.length)}ms`
          },
          tests: testResults,
          recommendations: [
            failed > 0 && 'Some services are down - app will use offline data when available',
            warnings > 0 && 'Some services are using fallback - full functionality maintained',
            totalTime > 10000 && 'Network connection appears slow - enable offline mode',
            passed === testResults.length && 'All systems operational - optimal performance'
          ].filter(Boolean)
        }
      };

    } catch (error) {
      return {
        success: false,
        error: 'Mobile compatibility test failed',
        message: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }
};