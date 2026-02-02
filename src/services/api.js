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

// Request interceptor for adding the auth token and handling offline caching
api.interceptors.request.use(
    async (config) => {
        try {
            // 1. Add auth token if available
            const authDataSerialized = await AsyncStorage.getItem('@AuthData');
            if (authDataSerialized) {
                const { token } = JSON.parse(authDataSerialized);
                if (token) {
                    config.headers.Authorization = `Bearer ${token}`;
                }
            }

            // 3. Handle Caching / Offline logic
            if (config.method === 'get') {
                const cacheKey = config.url;
                const cachedData = await cacheManager.get(cacheKey);

                if (cachedData) {
                    console.log(`📦 Cache Hit (Instant Load): ${config.url}`);
                    // Return the cached data as a rejected promise that the response interceptor will handle
                    return Promise.reject({
                        isCacheHit: true,
                        data: cachedData,
                        config
                    });
                }

                // If no cache and offline, we must fail
                const netInfo = await NetInfo.fetch();
                if (!netInfo.isConnected) {
                    return Promise.reject(new Error('Offline and no cached data available.'));
                }
            }
            // For POST/PUT requests, queue for later sync (only if offline)
            else if (['post', 'put', 'delete', 'patch'].includes(config.method)) {
                const netInfo = await NetInfo.fetch();
                if (!netInfo.isConnected) {
                    const actionType = api.getActionType(config);
                    if (actionType) {
                        await syncQueueManager.enqueue(actionType, {
                            url: config.url,
                            method: config.method,
                            data: config.data,
                            params: config.params
                        });

                        // Optimistically update cache to show immediate progress
                        if (actionType === 'complete_day') {
                            const dayId = config.url.split('/')[3];
                            api.optimisticallyUpdateCompletion(dayId);
                        }

                        return Promise.reject({
                            isOfflineQueued: true,
                            message: 'Action saved offline and will sync when online.',
                            config
                        });
                    }
                }
            }
        } catch (error) {
            console.error('API Request Interceptor Error:', error);
        }
        return config;
    },
    (error) => Promise.reject(error)
);

// Response interceptor for caching successful results and handling errors
api.interceptors.response.use(
    async (response) => {
        // Cache successful GET responses to improve app speed
        if (response.config.method === 'get' && response.data) {
            const cacheKey = response.config.url;
            const ttl = api.getCacheTTL(response.config.url);
            await cacheManager.set(cacheKey, response.data, { ttl });
        }
        return response;
    },
    async (error) => {
        // Return cached data (Cache-First strategy)
        if (error.isCacheHit) {
            return {
                data: error.data,
                fromCache: true,
                status: 200,
                config: error.config
            };
        }

        // Return a successful "queued" response if we're offline
        if (error.isOfflineQueued) {
            return {
                data: { success: true, queued: true, message: error.message },
                status: 202,
                config: error.config
            };
        }

        // Handle authentication errors
        if (error.response && error.response.status === 401) {
            await AsyncStorage.removeItem('@AuthData');
        }

        return Promise.reject(error);
    }
);

/**
 * Helper to determine action type for the sync queue
 */
api.getActionType = function (config) {
    const url = config.url || '';
    if (url.includes('/complete')) return 'complete_day';
    if (url.includes('/register')) return 'register_certificate';
    return null;
};

/**
 * Helper to determine how long to cache specific data
 */
api.getCacheTTL = function (url) {
    if (url.includes('/training-programs')) return 7200; // 2 hours
    if (url.includes('/training-days')) return 7200;     // 2 hours
    if (url.includes('/materials')) return 86400;         // 24 hours
    if (url.includes('/progress') || url.includes('/me')) return 600; // 10 minutes
    return 600; // 10 mins default
};

/**
 * Optimistically update multiple cache entries when a day is completed
 */
api.optimisticallyUpdateCompletion = async function (dayId) {
    try {
        console.log(`🚀 Optimistically updating cache for day ${dayId}`);

        // 1. Update Materials List for this day
        const materialsKey = `/api/training-days/${dayId}/materials`;
        await cacheManager.patch(materialsKey, (data) => {
            if (data && data.success && Array.isArray(data.data)) {
                return {
                    ...data,
                    data: data.data.map(m => ({ ...m, is_completed: true }))
                };
            }
            return data;
        });

        // 2. Update Program Progress
        // Since we don't easily know the programId from the dayId here without a lookup,
        // we'll try to find any progress cache entry and update it if it's relevant.
        // For simplicity in this specialized app, we'll iterate through known cache keys if needed,
        // but often the user only has one active program.
        const cacheIndex = await AsyncStorage.getItem('@CacheIndex');
        if (cacheIndex) {
            const keys = JSON.parse(cacheIndex);
            for (const key of keys) {
                // Update progress entries
                if (key.includes('/progress')) {
                    await cacheManager.patch(key, (data) => {
                        if (data && data.success && data.data) {
                            const newCompleted = (data.data.completed_days || 0) + 1;
                            const total = data.data.total_days || 1;
                            return {
                                ...data,
                                data: {
                                    ...data.data,
                                    completed_days: newCompleted,
                                    progress: (newCompleted / total) * 100
                                }
                            };
                        }
                        return data;
                    });
                }

                // Update course list entries
                if (key.includes('/app-user/courses')) {
                    await cacheManager.patch(key, (data) => {
                        if (data && data.success && data.data && data.data.training_programs) {
                            return {
                                ...data,
                                data: {
                                    ...data.data,
                                    training_programs: data.data.training_programs.map(p => {
                                        // Update progress for all programs (or we could try to be more specific)
                                        const newCompleted = (p.completed_days || 0) + 1;
                                        const total = p.total_days || 1;
                                        return {
                                            ...p,
                                            completed_days: newCompleted,
                                            progress: (newCompleted / total) * 100,
                                            status: newCompleted >= total ? 'completed' : 'in-progress'
                                        };
                                    })
                                }
                            };
                        }
                        return data;
                    });
                }
            }
        }
    } catch (error) {
        console.error('Failed to optimistically update cache:', error);
    }
};

export default api;
