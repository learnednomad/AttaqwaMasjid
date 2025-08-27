import AsyncStorage from '@react-native-async-storage/async-storage';
import * as FileSystem from 'expo-file-system';
import * as SQLite from 'expo-sqlite';
import NetInfo from '@react-native-community/netinfo';
import { Platform } from 'react-native';

// Database name
const DB_NAME = 'attaqwa_offline.db';

// Storage keys
const STORAGE_KEYS = {
  PRAYER_TIMES: 'offline_prayer_times',
  QURAN_DATA: 'offline_quran_data',
  USER_PROGRESS: 'offline_user_progress',
  ANNOUNCEMENTS: 'offline_announcements',
  EDUCATION_CONTENT: 'offline_education_content',
  SYNC_QUEUE: 'offline_sync_queue',
  LAST_SYNC: 'offline_last_sync',
};

interface SyncQueueItem {
  id: string;
  type: 'create' | 'update' | 'delete';
  endpoint: string;
  data: any;
  timestamp: number;
  retries: number;
}

export class OfflineStorageService {
  private static instance: OfflineStorageService;
  private db: SQLite.WebSQLDatabase | null = null;
  private isOnline: boolean = true;
  private syncQueue: SyncQueueItem[] = [];
  private syncInProgress: boolean = false;

  static getInstance(): OfflineStorageService {
    if (!OfflineStorageService.instance) {
      OfflineStorageService.instance = new OfflineStorageService();
    }
    return OfflineStorageService.instance;
  }

  async initialize() {
    // Initialize SQLite database
    await this.initDatabase();

    // Load sync queue
    await this.loadSyncQueue();

    // Monitor network status
    this.setupNetworkListener();

    // Start sync process if online
    if (this.isOnline) {
      this.startSync();
    }
  }

  private async initDatabase() {
    try {
      this.db = SQLite.openDatabase(DB_NAME);

      // Create tables for offline storage
      await this.executeSql(`
        CREATE TABLE IF NOT EXISTS prayer_times (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          date TEXT NOT NULL,
          prayer_name TEXT NOT NULL,
          time TEXT NOT NULL,
          iqama_time TEXT,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          UNIQUE(date, prayer_name)
        )
      `);

      await this.executeSql(`
        CREATE TABLE IF NOT EXISTS quran_progress (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          surah_number INTEGER NOT NULL,
          ayah_number INTEGER NOT NULL,
          memorization_level INTEGER DEFAULT 0,
          last_reviewed TIMESTAMP,
          user_id TEXT,
          synced BOOLEAN DEFAULT 0,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          UNIQUE(surah_number, ayah_number, user_id)
        )
      `);

      await this.executeSql(`
        CREATE TABLE IF NOT EXISTS educational_content (
          id TEXT PRIMARY KEY,
          title TEXT NOT NULL,
          content TEXT,
          type TEXT,
          age_group TEXT,
          downloaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          last_accessed TIMESTAMP,
          file_path TEXT
        )
      `);

      await this.executeSql(`
        CREATE TABLE IF NOT EXISTS user_activities (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          activity_type TEXT NOT NULL,
          activity_data TEXT,
          timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          synced BOOLEAN DEFAULT 0
        )
      `);

      console.log('Offline database initialized');
    } catch (error) {
      console.error('Error initializing database:', error);
    }
  }

  private executeSql(sql: string, params: any[] = []): Promise<any> {
    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject(new Error('Database not initialized'));
        return;
      }

      this.db.transaction(
        tx => {
          tx.executeSql(
            sql,
            params,
            (_, result) => resolve(result),
            (_, error) => {
              reject(error);
              return false;
            }
          );
        },
        error => reject(error),
        () => {}
      );
    });
  }

  private setupNetworkListener() {
    NetInfo.addEventListener(state => {
      const wasOffline = !this.isOnline;
      this.isOnline = state.isConnected ?? false;

      if (wasOffline && this.isOnline) {
        // Just came online, start syncing
        console.log('Network restored, starting sync...');
        this.startSync();
      }
    });
  }

  // Prayer Times Storage
  async savePrayerTimes(date: string, times: any[]) {
    try {
      // Save to AsyncStorage for quick access
      await AsyncStorage.setItem(
        `${STORAGE_KEYS.PRAYER_TIMES}_${date}`,
        JSON.stringify(times)
      );

      // Save to SQLite for persistence
      for (const prayer of times) {
        await this.executeSql(
          `INSERT OR REPLACE INTO prayer_times (date, prayer_name, time, iqama_time) 
           VALUES (?, ?, ?, ?)`,
          [date, prayer.name, prayer.time, prayer.iqamaTime]
        );
      }
    } catch (error) {
      console.error('Error saving prayer times:', error);
    }
  }

  async getPrayerTimes(date: string): Promise<any[]> {
    try {
      // Try AsyncStorage first
      const cached = await AsyncStorage.getItem(`${STORAGE_KEYS.PRAYER_TIMES}_${date}`);
      if (cached) {
        return JSON.parse(cached);
      }

      // Fallback to SQLite
      const result = await this.executeSql(
        'SELECT * FROM prayer_times WHERE date = ? ORDER BY time',
        [date]
      );

      return result.rows._array || [];
    } catch (error) {
      console.error('Error getting prayer times:', error);
      return [];
    }
  }

  // Quran Progress Storage
  async saveQuranProgress(progress: any) {
    try {
      await this.executeSql(
        `INSERT OR REPLACE INTO quran_progress 
         (surah_number, ayah_number, memorization_level, last_reviewed, user_id, synced) 
         VALUES (?, ?, ?, ?, ?, ?)`,
        [
          progress.surahNumber,
          progress.ayahNumber,
          progress.memorizationLevel,
          new Date().toISOString(),
          progress.userId,
          this.isOnline ? 1 : 0,
        ]
      );

      // Queue for sync if offline
      if (!this.isOnline) {
        await this.addToSyncQueue('update', '/quran/progress', progress);
      }
    } catch (error) {
      console.error('Error saving Quran progress:', error);
    }
  }

  async getQuranProgress(userId: string): Promise<any[]> {
    try {
      const result = await this.executeSql(
        'SELECT * FROM quran_progress WHERE user_id = ? ORDER BY surah_number, ayah_number',
        [userId]
      );

      return result.rows._array || [];
    } catch (error) {
      console.error('Error getting Quran progress:', error);
      return [];
    }
  }

  // Educational Content Storage
  async saveEducationalContent(content: any) {
    try {
      // Save metadata to SQLite
      await this.executeSql(
        `INSERT OR REPLACE INTO educational_content 
         (id, title, content, type, age_group, file_path) 
         VALUES (?, ?, ?, ?, ?, ?)`,
        [
          content.id,
          content.title,
          JSON.stringify(content.content),
          content.type,
          content.ageGroup,
          content.filePath,
        ]
      );

      // Save full content to AsyncStorage
      await AsyncStorage.setItem(
        `${STORAGE_KEYS.EDUCATION_CONTENT}_${content.id}`,
        JSON.stringify(content)
      );

      // Download media files if any
      if (content.mediaUrls && content.mediaUrls.length > 0) {
        await this.downloadMediaFiles(content.id, content.mediaUrls);
      }
    } catch (error) {
      console.error('Error saving educational content:', error);
    }
  }

  async getEducationalContent(contentId: string): Promise<any | null> {
    try {
      // Try AsyncStorage first
      const cached = await AsyncStorage.getItem(
        `${STORAGE_KEYS.EDUCATION_CONTENT}_${contentId}`
      );
      if (cached) {
        return JSON.parse(cached);
      }

      // Fallback to SQLite
      const result = await this.executeSql(
        'SELECT * FROM educational_content WHERE id = ?',
        [contentId]
      );

      if (result.rows.length > 0) {
        const row = result.rows.item(0);
        return {
          ...row,
          content: JSON.parse(row.content),
        };
      }

      return null;
    } catch (error) {
      console.error('Error getting educational content:', error);
      return null;
    }
  }

  // Media File Management
  private async downloadMediaFiles(contentId: string, urls: string[]) {
    const downloadDir = `${FileSystem.documentDirectory}media/${contentId}/`;

    try {
      // Create directory if it doesn't exist
      await FileSystem.makeDirectoryAsync(downloadDir, { intermediates: true });

      for (const url of urls) {
        const filename = url.split('/').pop() || 'file';
        const localUri = downloadDir + filename;

        // Check if file already exists
        const fileInfo = await FileSystem.getInfoAsync(localUri);
        if (!fileInfo.exists) {
          // Download file
          const downloadResult = await FileSystem.downloadAsync(url, localUri);
          console.log('Downloaded:', downloadResult.uri);
        }
      }
    } catch (error) {
      console.error('Error downloading media files:', error);
    }
  }

  // User Activity Tracking
  async trackActivity(type: string, data: any) {
    try {
      await this.executeSql(
        'INSERT INTO user_activities (activity_type, activity_data, synced) VALUES (?, ?, ?)',
        [type, JSON.stringify(data), this.isOnline ? 1 : 0]
      );

      // Queue for sync if offline
      if (!this.isOnline) {
        await this.addToSyncQueue('create', '/activities/track', { type, data });
      }
    } catch (error) {
      console.error('Error tracking activity:', error);
    }
  }

  // Sync Queue Management
  private async loadSyncQueue() {
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEYS.SYNC_QUEUE);
      if (stored) {
        this.syncQueue = JSON.parse(stored);
      }
    } catch (error) {
      console.error('Error loading sync queue:', error);
    }
  }

  private async saveSyncQueue() {
    try {
      await AsyncStorage.setItem(
        STORAGE_KEYS.SYNC_QUEUE,
        JSON.stringify(this.syncQueue)
      );
    } catch (error) {
      console.error('Error saving sync queue:', error);
    }
  }

  async addToSyncQueue(type: 'create' | 'update' | 'delete', endpoint: string, data: any) {
    const item: SyncQueueItem = {
      id: `${Date.now()}_${Math.random()}`,
      type,
      endpoint,
      data,
      timestamp: Date.now(),
      retries: 0,
    };

    this.syncQueue.push(item);
    await this.saveSyncQueue();

    // Try to sync immediately if online
    if (this.isOnline && !this.syncInProgress) {
      this.startSync();
    }
  }

  // Sync Process
  private async startSync() {
    if (this.syncInProgress || this.syncQueue.length === 0) return;

    this.syncInProgress = true;
    console.log('Starting sync process...');

    try {
      const itemsToSync = [...this.syncQueue];
      const failedItems: SyncQueueItem[] = [];

      for (const item of itemsToSync) {
        try {
          await this.syncItem(item);
          // Remove from queue if successful
          this.syncQueue = this.syncQueue.filter(i => i.id !== item.id);
        } catch (error) {
          console.error(`Failed to sync item ${item.id}:`, error);
          item.retries++;
          
          if (item.retries < 3) {
            failedItems.push(item);
          } else {
            console.error(`Giving up on item ${item.id} after 3 retries`);
          }
        }
      }

      // Re-add failed items to queue
      this.syncQueue = [...this.syncQueue, ...failedItems];
      await this.saveSyncQueue();

      // Update last sync time
      await AsyncStorage.setItem(STORAGE_KEYS.LAST_SYNC, new Date().toISOString());

      // Mark synced items in database
      await this.markItemsAsSynced();

      console.log('Sync completed');
    } catch (error) {
      console.error('Error during sync:', error);
    } finally {
      this.syncInProgress = false;
    }
  }

  private async syncItem(item: SyncQueueItem) {
    // This would make actual API calls to sync data
    // Implementation depends on your API structure
    const { type, endpoint, data } = item;

    const method = type === 'delete' ? 'DELETE' : type === 'create' ? 'POST' : 'PUT';
    
    const response = await fetch(`${process.env.EXPO_PUBLIC_API_URL}${endpoint}`, {
      method,
      headers: {
        'Content-Type': 'application/json',
        // Add auth headers
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      throw new Error(`Sync failed: ${response.status}`);
    }

    return response.json();
  }

  private async markItemsAsSynced() {
    try {
      await this.executeSql('UPDATE quran_progress SET synced = 1 WHERE synced = 0');
      await this.executeSql('UPDATE user_activities SET synced = 1 WHERE synced = 0');
    } catch (error) {
      console.error('Error marking items as synced:', error);
    }
  }

  // Cleanup old data
  async cleanupOldData(daysToKeep: number = 30) {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - daysToKeep);
    const cutoffTimestamp = cutoffDate.toISOString();

    try {
      // Clean old prayer times
      await this.executeSql(
        'DELETE FROM prayer_times WHERE created_at < ?',
        [cutoffTimestamp]
      );

      // Clean old activities
      await this.executeSql(
        'DELETE FROM user_activities WHERE timestamp < ? AND synced = 1',
        [cutoffTimestamp]
      );

      // Clean AsyncStorage
      const keys = await AsyncStorage.getAllKeys();
      const keysToRemove = keys.filter(key => {
        if (key.startsWith(STORAGE_KEYS.PRAYER_TIMES)) {
          const dateStr = key.split('_').pop();
          if (dateStr) {
            const date = new Date(dateStr);
            return date < cutoffDate;
          }
        }
        return false;
      });

      if (keysToRemove.length > 0) {
        await AsyncStorage.multiRemove(keysToRemove);
      }

      console.log('Cleanup completed');
    } catch (error) {
      console.error('Error during cleanup:', error);
    }
  }

  // Get storage info
  async getStorageInfo() {
    try {
      const dbSize = await this.getDatabaseSize();
      const cacheSize = await this.getCacheSize();
      const mediaSize = await this.getMediaSize();

      return {
        database: dbSize,
        cache: cacheSize,
        media: mediaSize,
        total: dbSize + cacheSize + mediaSize,
      };
    } catch (error) {
      console.error('Error getting storage info:', error);
      return {
        database: 0,
        cache: 0,
        media: 0,
        total: 0,
      };
    }
  }

  private async getDatabaseSize(): Promise<number> {
    // Get database file size
    const dbPath = `${FileSystem.documentDirectory}SQLite/${DB_NAME}`;
    try {
      const info = await FileSystem.getInfoAsync(dbPath);
      return info.exists && info.size ? info.size : 0;
    } catch {
      return 0;
    }
  }

  private async getCacheSize(): Promise<number> {
    // Estimate AsyncStorage size
    try {
      const keys = await AsyncStorage.getAllKeys();
      let totalSize = 0;
      
      for (const key of keys) {
        const value = await AsyncStorage.getItem(key);
        if (value) {
          totalSize += value.length * 2; // Rough estimate (2 bytes per character)
        }
      }
      
      return totalSize;
    } catch {
      return 0;
    }
  }

  private async getMediaSize(): Promise<number> {
    // Get media directory size
    const mediaDir = `${FileSystem.documentDirectory}media/`;
    try {
      const info = await FileSystem.getInfoAsync(mediaDir);
      if (info.exists && info.isDirectory) {
        // This would need recursive directory size calculation
        return 0; // Placeholder
      }
      return 0;
    } catch {
      return 0;
    }
  }
}

// Export singleton instance
export const offlineStorage = OfflineStorageService.getInstance();