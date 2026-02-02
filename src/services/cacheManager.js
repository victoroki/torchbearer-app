import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * Cache Manager
 * Handles caching of API responses with TTL support
 */

const CACHE_PREFIX = '@Cache:';
const CACHE_INDEX_KEY = '@CacheIndex';

class CacheManager {
    /**
     * Store data in cache with optional TTL
     * @param {string} key - Cache key
     * @param {any} data - Data to cache
     * @param {object} options - Options { ttl: seconds }
     */
    async set(key, data, options = {}) {
        try {
            const cacheKey = CACHE_PREFIX + key;
            const cacheEntry = {
                data,
                timestamp: Date.now(),
                ttl: options.ttl || null, // null = no expiration
            };

            await AsyncStorage.setItem(cacheKey, JSON.stringify(cacheEntry));

            // Update cache index
            await this.updateIndex(key);

            return true;
        } catch (error) {
            console.error('Cache set error:', error);
            return false;
        }
    }

    /**
     * Retrieve data from cache
     * @param {string} key - Cache key
     * @returns {any|null} Cached data or null if not found/expired
     */
    async get(key) {
        try {
            const cacheKey = CACHE_PREFIX + key;
            const cached = await AsyncStorage.getItem(cacheKey);

            if (!cached) {
                return null;
            }

            const cacheEntry = JSON.parse(cached);

            // Check if expired
            if (cacheEntry.ttl) {
                const age = (Date.now() - cacheEntry.timestamp) / 1000; // seconds
                if (age > cacheEntry.ttl) {
                    // Expired - remove it
                    await this.remove(key);
                    return null;
                }
            }

            return cacheEntry.data;
        } catch (error) {
            console.error('Cache get error:', error);
            return null;
        }
    }

    /**
     * Patch existing cache entry with new data
     * @param {string} key - Cache key
     * @param {function|object} updater - Function that receives old data and returns new data, or new data object
     */
    async patch(key, updater) {
        try {
            const cacheKey = CACHE_PREFIX + key;
            const cached = await AsyncStorage.getItem(cacheKey);
            if (!cached) return false;

            const cacheEntry = JSON.parse(cached);
            let newData;

            if (typeof updater === 'function') {
                newData = updater(cacheEntry.data);
            } else {
                newData = { ...cacheEntry.data, ...updater };
            }

            cacheEntry.data = newData;
            cacheEntry.timestamp = Date.now(); // Update timestamp to prevent immediate expiration

            await AsyncStorage.setItem(cacheKey, JSON.stringify(cacheEntry));
            return true;
        } catch (error) {
            console.error('Cache patch error:', error);
            return false;
        }
    }

    /**
     * Remove item from cache
     * @param {string} key - Cache key
     */
    async remove(key) {
        try {
            const cacheKey = CACHE_PREFIX + key;
            await AsyncStorage.removeItem(cacheKey);
            await this.removeFromIndex(key);
            return true;
        } catch (error) {
            console.error('Cache remove error:', error);
            return false;
        }
    }

    /**
     * Clear all expired cache entries
     */
    async clearExpired() {
        try {
            const index = await this.getIndex();
            let clearedCount = 0;

            for (const key of index) {
                const cacheKey = CACHE_PREFIX + key;
                const cached = await AsyncStorage.getItem(cacheKey);

                if (cached) {
                    const cacheEntry = JSON.parse(cached);

                    if (cacheEntry.ttl) {
                        const age = (Date.now() - cacheEntry.timestamp) / 1000;
                        if (age > cacheEntry.ttl) {
                            await this.remove(key);
                            clearedCount++;
                        }
                    }
                }
            }

            console.log(`🗑️ Cleared ${clearedCount} expired cache entries`);
            return clearedCount;
        } catch (error) {
            console.error('Clear expired cache error:', error);
            return 0;
        }
    }

    /**
     * Clear all cache
     */
    async clearAll() {
        try {
            const index = await this.getIndex();

            for (const key of index) {
                await this.remove(key);
            }

            await AsyncStorage.removeItem(CACHE_INDEX_KEY);
            console.log('🗑️ All cache cleared');
            return true;
        } catch (error) {
            console.error('Clear all cache error:', error);
            return false;
        }
    }

    /**
     * Get cache statistics
     */
    async getStats() {
        try {
            const index = await this.getIndex();
            let totalSize = 0;
            let expiredCount = 0;
            let validCount = 0;

            for (const key of index) {
                const cacheKey = CACHE_PREFIX + key;
                const cached = await AsyncStorage.getItem(cacheKey);

                if (cached) {
                    totalSize += cached.length;
                    const cacheEntry = JSON.parse(cached);

                    if (cacheEntry.ttl) {
                        const age = (Date.now() - cacheEntry.timestamp) / 1000;
                        if (age > cacheEntry.ttl) {
                            expiredCount++;
                        } else {
                            validCount++;
                        }
                    } else {
                        validCount++;
                    }
                }
            }

            return {
                totalEntries: index.length,
                validEntries: validCount,
                expiredEntries: expiredCount,
                totalSizeBytes: totalSize,
                totalSizeMB: (totalSize / (1024 * 1024)).toFixed(2)
            };
        } catch (error) {
            console.error('Get cache stats error:', error);
            return null;
        }
    }

    /**
     * Update cache index
     * @private
     */
    async updateIndex(key) {
        try {
            const index = await this.getIndex();
            if (!index.includes(key)) {
                index.push(key);
                await AsyncStorage.setItem(CACHE_INDEX_KEY, JSON.stringify(index));
            }
        } catch (error) {
            console.error('Update index error:', error);
        }
    }

    /**
     * Remove from cache index
     * @private
     */
    async removeFromIndex(key) {
        try {
            const index = await this.getIndex();
            const newIndex = index.filter(k => k !== key);
            await AsyncStorage.setItem(CACHE_INDEX_KEY, JSON.stringify(newIndex));
        } catch (error) {
            console.error('Remove from index error:', error);
        }
    }

    /**
     * Get cache index
     * @private
     */
    async getIndex() {
        try {
            const index = await AsyncStorage.getItem(CACHE_INDEX_KEY);
            return index ? JSON.parse(index) : [];
        } catch (error) {
            console.error('Get index error:', error);
            return [];
        }
    }
}

export const cacheManager = new CacheManager();
