import AsyncStorage from '@react-native-async-storage/async-storage';

const CACHE_PREFIX = '@nexus_cache:';

export const CacheKeys = {
  MEDICINES_LIST: 'MEDICINES_LIST',
  CATEGORIES: 'CATEGORIES',
  ORDERS_LIST: 'ORDERS_LIST',
  USER_PROFILE: 'USER_PROFILE',
};

const TTL_DEFAULTS = {
  [CacheKeys.MEDICINES_LIST]: 5 * 60 * 1000, // 5 min
  [CacheKeys.CATEGORIES]: 60 * 60 * 1000,    // 1 hour
  [CacheKeys.ORDERS_LIST]: 2 * 60 * 1000,    // 2 min
  [CacheKeys.USER_PROFILE]: 10 * 60 * 1000,  // 10 min
};

interface CachedData {
  data: any;
  timestamp: number;
  ttl: number;
}

/**
 * Enterprise Offline Cache Service
 * - Handles data persistence with TTL
 * - Automatic expiration checks
 */
export const offlineCache = {
  async set(key: string, data: any, ttlOverride?: number) {
    try {
      const cacheData: CachedData = {
        data,
        timestamp: Date.now(),
        ttl: ttlOverride || (TTL_DEFAULTS as any)[key] || 5 * 60 * 1000,
      };
      await AsyncStorage.setItem(`${CACHE_PREFIX}${key}`, JSON.stringify(cacheData));
    } catch (error) {
      console.error('Cache Set Error:', error);
    }
  },

  async get(key: string) {
    try {
      const raw = await AsyncStorage.getItem(`${CACHE_PREFIX}${key}`);
      if (!raw) return null;

      const { data, timestamp, ttl }: CachedData = JSON.parse(raw);
      const isExpired = Date.now() - timestamp > ttl;

      return {
        data,
        isStale: isExpired,
        lastUpdated: new Date(timestamp),
      };
    } catch (error) {
      console.error('Cache Get Error:', error);
      return null;
    }
  },

  async clear(key?: string) {
    try {
      if (key) {
        await AsyncStorage.removeItem(`${CACHE_PREFIX}${key}`);
      } else {
        const keys = await AsyncStorage.getAllKeys();
        const cacheKeys = keys.filter(k => k.startsWith(CACHE_PREFIX));
        await AsyncStorage.multiRemove(cacheKeys);
      }
    } catch (error) {
      console.error('Cache Clear Error:', error);
    }
  },

  async clearExpired() {
    try {
      const keys = await AsyncStorage.getAllKeys();
      const cacheKeys = keys.filter(k => k.startsWith(CACHE_PREFIX));
      for (const k of cacheKeys) {
        const raw = await AsyncStorage.getItem(k);
        if (raw) {
          const { timestamp, ttl }: CachedData = JSON.parse(raw);
          if (Date.now() - timestamp > ttl) {
            await AsyncStorage.removeItem(k);
          }
        }
      }
    } catch (error) {
      console.error('Cache Clear Expired Error:', error);
    }
  }
};
