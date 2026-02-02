import React, { createContext, useState, useContext, useEffect, useCallback } from 'react';
import NetInfo from '@react-native-community/netinfo';
import { syncQueueManager } from '../services/syncQueueManager';
import { cacheManager } from '../services/cacheManager';

const NetworkContext = createContext({});

export const NetworkProvider = ({ children }) => {
    const [isConnected, setIsConnected] = useState(true);
    const [connectionType, setConnectionType] = useState('unknown');
    const [isOfflineMode, setIsOfflineMode] = useState(false);
    const [syncStatus, setSyncStatus] = useState({
        syncing: false,
        queueCount: 0,
        lastSync: null,
        error: null
    });

    // Monitor network state
    useEffect(() => {
        const unsubscribe = NetInfo.addEventListener(state => {
            const wasOffline = !isConnected;
            const isNowOnline = state.isConnected;

            setIsConnected(state.isConnected);
            setConnectionType(state.type);

            // Connection restored - trigger sync
            if (wasOffline && isNowOnline && !isOfflineMode) {
                handleConnectionRestored();
            }
        });

        // Initial check
        NetInfo.fetch().then(state => {
            setIsConnected(state.isConnected);
            setConnectionType(state.type);
        });

        return () => unsubscribe();
    }, [isConnected, isOfflineMode]);

    // Handle connection restored
    const handleConnectionRestored = useCallback(async () => {
        console.log('📡 Connection restored - starting sync...');

        try {
            setSyncStatus(prev => ({ ...prev, syncing: true, error: null }));

            // Get queue count
            const queueCount = await syncQueueManager.getQueueCount();
            setSyncStatus(prev => ({ ...prev, queueCount }));

            if (queueCount > 0) {
                // Sync all queued actions
                const result = await syncQueueManager.syncAll();

                setSyncStatus({
                    syncing: false,
                    queueCount: 0,
                    lastSync: new Date(),
                    error: result.failed > 0 ? `${result.failed} items failed to sync` : null
                });

                // Refresh cache after successful sync
                if (result.success > 0) {
                    await cacheManager.clearExpired();
                }
            } else {
                setSyncStatus(prev => ({
                    ...prev,
                    syncing: false,
                    lastSync: new Date()
                }));
            }
        } catch (error) {
            console.error('Sync error:', error);
            setSyncStatus(prev => ({
                ...prev,
                syncing: false,
                error: 'Sync failed. Will retry automatically.'
            }));
        }
    }, []);

    // Manual sync trigger
    const syncNow = useCallback(async () => {
        if (!isConnected) {
            return { success: false, message: 'No internet connection' };
        }

        await handleConnectionRestored();
        return { success: true };
    }, [isConnected, handleConnectionRestored]);

    // Toggle offline mode (user-controlled)
    const toggleOfflineMode = useCallback(() => {
        setIsOfflineMode(prev => !prev);
    }, []);

    // Download materials for offline use
    const downloadForOffline = useCallback(async (dayId, materials) => {
        // This will be implemented in fileCacheManager
        // For now, just a placeholder
        console.log(`Downloading materials for day ${dayId}...`);
        return { success: true, downloaded: materials.length };
    }, []);

    const value = {
        isConnected: isConnected && !isOfflineMode,
        isOfflineMode,
        connectionType,
        syncStatus,
        toggleOfflineMode,
        syncNow,
        downloadForOffline
    };

    return (
        <NetworkContext.Provider value={value}>
            {children}
        </NetworkContext.Provider>
    );
};

export const useNetwork = () => {
    const context = useContext(NetworkContext);
    if (!context) {
        throw new Error('useNetwork must be used within NetworkProvider');
    }
    return context;
};
