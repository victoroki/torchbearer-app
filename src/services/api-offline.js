import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import NetInfo from '@react-native-community/netinfo';
import { cacheManager } from './cacheManager';
import { syncQueueManager } from './syncQueueManager';

const API_BASE_URL = 'https://admin.torchbearer.co.ke';

const api = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
    },
});

// Request interceptor for adding the auth token and handling offline
api.interceptors.request.use(
    async (config) => {
        try {
            // Add auth token
            const authDataSerialized = await AsyncStorage.getItem('@AuthData');
            if (authDataSerialized) {
                const { token } = JSON.parse(authDataSerialized);
                if (token) {
                    config.headers.Authorization = `Bearer ${token}`;
                }
            }

            // Check network connectivity
            const netInfo = await NetInfo.fetch();
            const isConnected = netInfo.isConnected;

            // If offline, handle based on request method
            if (!isConnected) {
                if (config.method === 'get') {
                    // Try to serve from cache for GET requests
                    const cacheKey = config.url;
                    const cachedData = await cacheManager.get(cacheKey);

                    if (cachedData) {
                        console.log(`📦 Serving from cache: ${config.url}`);
                        // Return cached data by rejecting with special flag
                        return Promise.reject({
                            isOfflineCache: true,
                            data: cachedData,
                            config
                        });
                    } else {
                        // No cache available
                        return Promise.reject({
                            isOfflineError: true,
                            message: 'No internet connection and no cached data available',
                            config
                        });
                    }
                } else if (['post', 'put', 'delete', 'patch'].includes(config.method)) {
                    // Queue write operations for later sync
                    const actionType = this.getActionType(config);

                    if (actionType) {
                        await syncQueueManager.enqueue(actionType, {
                            url: config.url,
                            method: config.method,
                            data: config.data
                        });

                        console.log(`📥 Queued for sync: ${config.method.toUpperCase()} ${config.url}`);

                        return Promise.reject({
                            isOfflineQueued: true,
                            message: 'Action queued for sync when online',
                            config
                        });
                    }
                }
            }
        } catch (error) {
            console.error('Request interceptor error:', error);
        }

        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Response interceptor for caching and error handling
api.interceptors.response.use(
    async (response) => {
        // Cache successful GET responses
        if (response.config.method === 'get' && response.data) {
            const cacheKey = response.config.url;
            const ttl = this.getCacheTTL(response.config.url);
            await cacheManager.set(cacheKey, response.data, { ttl });
            console.log(`💾 Cached response: ${response.config.url} (TTL: ${ttl}s)`);
        }

        return response;
    },
    async (error) => {
        // Handle offline cache responses
        if (error.isOfflineCache) {
            return {
                data: error.data,
                fromCache: true,
                status: 200,
                config: error.config
            };
        }

        // Handle offline queued responses
        if (error.isOfflineQueued) {
            return {
                data: {
                    success: true,
                    queued: true,
                    message: 'Action will be synced when online'
                },
                fromCache: false,
                status: 202, // Accepted
                config: error.config
            };
        }

        // Handle offline errors
        if (error.isOfflineError) {
            return Promise.reject({
                message: error.message,
                isOffline: true
            });
        }

        // Handle 401 errors
        if (error.response && error.response.status === 401) {
            await AsyncStorage.removeItem('@AuthData');
        }

        return Promise.reject(error);
    }
);

/**
 * Determine action type from API config
 * @private
 */
api.getActionType = function (config) {
    const url = config.url;

    // Map URLs to action types
    if (url.includes('/training-days/') && url.includes('/complete')) {
        const dayId = url.match(/\/training-days\/(\d+)\/complete/)?.[1];
        return dayId ? 'complete_day' : null;
    }

    if (url.includes('/certificates/register')) {
        return 'register_certificate';
    }

    // Add more mappings as needed
    return null;
};

/**
 * Get cache TTL based on endpoint
 * @private
 */
api.getCacheTTL = function (url) {
    // Training programs - cache for 24 hours
    if (url.includes('/training-programs') && !url.includes('/progress')) {
        return 86400; // 24 hours
    }

    // Training days - cache for 24 hours
    if (url.includes('/training-days') && !url.includes('/complete')) {
        return 86400; // 24 hours
    }

    // Materials - cache for 7 days
    if (url.includes('/materials')) {
        return 604800; // 7 days
    }

    // Progress - cache for 1 hour
    if (url.includes('/progress')) {
        return 3600; // 1 hour
    }

    // User profile - cache for 1 hour
    if (url.includes('/me')) {
        return 3600; // 1 hour
    }

    // Default: 30 minutes
    return 1800;
};

export default api;
