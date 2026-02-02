import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useNetwork } from '../context/NetworkContext';

export default function OfflineBanner() {
    const { isConnected, syncStatus } = useNetwork();

    // Don't show banner if connected and not syncing
    if (isConnected && !syncStatus.syncing) {
        return null;
    }

    // Show syncing status
    if (syncStatus.syncing) {
        return (
            <View style={[styles.banner, styles.bannerSyncing]}>
                <Text style={styles.bannerIcon}>🔄</Text>
                <View style={styles.bannerTextContainer}>
                    <Text style={styles.bannerText}>
                        Syncing {syncStatus.queueCount} {syncStatus.queueCount === 1 ? 'item' : 'items'}...
                    </Text>
                </View>
            </View>
        );
    }

    // Show offline status
    if (!isConnected) {
        return (
            <View style={[styles.banner, styles.bannerOffline]}>
                <Text style={styles.bannerIcon}>📡</Text>
                <View style={styles.bannerTextContainer}>
                    <Text style={styles.bannerText}>You're offline</Text>
                    <Text style={styles.bannerSubtext}>
                        Changes will sync when connected
                    </Text>
                </View>
            </View>
        );
    }

    // Show error if sync failed
    if (syncStatus.error) {
        return (
            <View style={[styles.banner, styles.bannerError]}>
                <Text style={styles.bannerIcon}>⚠️</Text>
                <View style={styles.bannerTextContainer}>
                    <Text style={styles.bannerText}>Sync issue</Text>
                    <Text style={styles.bannerSubtext}>{syncStatus.error}</Text>
                </View>
            </View>
        );
    }

    return null;
}

const styles = StyleSheet.create({
    banner: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingVertical: 12,
        gap: 12,
    },
    bannerOffline: {
        backgroundColor: '#fef3c7',
        borderBottomWidth: 1,
        borderBottomColor: '#fbbf24',
    },
    bannerSyncing: {
        backgroundColor: '#dbeafe',
        borderBottomWidth: 1,
        borderBottomColor: '#60a5fa',
    },
    bannerError: {
        backgroundColor: '#fee2e2',
        borderBottomWidth: 1,
        borderBottomColor: '#f87171',
    },
    bannerIcon: {
        fontSize: 20,
    },
    bannerTextContainer: {
        flex: 1,
    },
    bannerText: {
        fontSize: 14,
        fontWeight: '700',
        color: '#1a1a1a',
        marginBottom: 2,
    },
    bannerSubtext: {
        fontSize: 12,
        color: '#666666',
    },
});
