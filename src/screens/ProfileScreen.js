import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    ScrollView,
    TouchableOpacity,
    StyleSheet,
    Image,
    Alert,
} from 'react-native';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

export default function ProfileScreen({ navigation }) {
    const { user, logout } = useAuth();
    const [progress, setProgress] = useState({ progress: 0, completed_days: 0, total_days: 0 });

    useEffect(() => {
        fetchProgress();
    }, []);

    const fetchProgress = async () => {
        try {
            const coursesRes = await api.get('/api/app-user/courses');
            const programs = coursesRes.data.data.training_programs || [];
            if (programs.length > 0) {
                const progressRes = await api.get(`/api/training-programs/${programs[0].id}/progress`);
                if (progressRes.data.success) {
                    setProgress(progressRes.data.data);
                }
            }
        } catch (error) {
            console.error('Error fetching profile progress:', error);
        }
    };

    const handleChangePassword = () => {
        Alert.alert(
            'Change Password',
            'You will be redirected to change your password.',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Continue', onPress: () => {
                        // TODO: Navigate to change password screen
                    }
                },
            ]
        );
    };

    const handleHelpSupport = () => {
        Alert.alert(
            'Help & Support',
            'Contact our support team for assistance.',
            [
                { text: 'OK' },
            ]
        );
    };

    const handleLogout = () => {
        Alert.alert(
            'Logout',
            'Are you sure you want to logout?',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Logout', style: 'destructive', onPress: async () => {
                        await logout();
                    }
                },
            ]
        );
    };

    return (
        <View style={styles.container}>
            <ScrollView
                style={styles.scrollView}
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
            >
                {/* Header */}
                <View style={styles.header}>
                    <TouchableOpacity
                        style={styles.backButton}
                        onPress={() => navigation.goBack()}
                    >
                        <Text style={styles.backIcon}>‹</Text>
                    </TouchableOpacity>
                    <Text style={styles.headerTitle}>Profile</Text>
                    <View style={styles.headerSpacer} />
                </View>

                {/* Profile Card */}
                <View style={styles.profileCard}>
                    <View style={styles.avatarContainer}>
                        <View style={styles.avatar}>
                            <Text style={styles.avatarText}>
                                {user?.name?.charAt(0) || 'A'}
                            </Text>
                        </View>
                    </View>

                    <Text style={styles.userName}>{user?.name || 'Alex Johnson'}</Text>
                    <Text style={styles.userEmail}>
                        {user?.email || 'alex.johnson@premium-training.com'}
                    </Text>

                    <View style={styles.membershipBadge}>
                        <Text style={styles.membershipText}>PREMIUM MEMBER • DAY {progress.completed_days}/{progress.total_days}</Text>
                    </View>
                </View>

                {/* Training & Progress Section */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>TRAINING & PROGRESS</Text>

                    <View style={styles.statsCard}>
                        <View style={styles.statItem}>
                            <View style={styles.statIcon}>
                                <Text style={styles.statEmoji}>📚</Text>
                            </View>
                            <View style={styles.statInfo}>
                                <Text style={styles.statLabel}>Training Progress</Text>
                                <Text style={styles.statValue}>{progress.completed_days} of {progress.total_days} days completed</Text>
                            </View>
                            <View style={styles.statProgress}>
                                <View style={styles.progressBarSmall}>
                                    <View style={[styles.progressFillSmall, { width: `${progress.progress}%` }]} />
                                </View>
                                <Text style={styles.statPercentage}>{progress.progress.toFixed(0)}%</Text>
                            </View>
                        </View>

                        <View style={styles.divider} />

                        <View style={styles.statItem}>
                            <View style={styles.statIcon}>
                                <Text style={styles.statEmoji}>🏆</Text>
                            </View>
                            <View style={styles.statInfo}>
                                <Text style={styles.statLabel}>Certificate Status</Text>
                                <Text style={styles.statValue}>
                                    {progress.progress >= 100 ? 'Claim your certificate!' : `Eligible on Day ${progress.total_days}`}
                                </Text>
                            </View>
                            <View style={[styles.checkmarkContainer, progress.progress < 100 && { backgroundColor: '#e8e8e8' }]}>
                                <Text style={styles.checkmark}>{progress.progress >= 100 ? '✓' : '🔒'}</Text>
                            </View>
                        </View>
                    </View>
                </View>

                {/* Account Security Section */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>ACCOUNT SECURITY</Text>

                    <TouchableOpacity
                        style={styles.menuItem}
                        onPress={handleChangePassword}
                        activeOpacity={0.7}
                    >
                        <View style={styles.menuIcon}>
                            <Text style={styles.menuEmoji}>🔐</Text>
                        </View>
                        <Text style={styles.menuText}>Change Password</Text>
                        <Text style={styles.chevronIcon}>›</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={styles.menuItem}
                        onPress={handleHelpSupport}
                        activeOpacity={0.7}
                    >
                        <View style={styles.menuIcon}>
                            <Text style={styles.menuEmoji}>❓</Text>
                        </View>
                        <Text style={styles.menuText}>Help & Support</Text>
                        <Text style={styles.chevronIcon}>›</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[styles.menuItem, styles.logoutItem]}
                        onPress={handleLogout}
                        activeOpacity={0.7}
                    >
                        <View style={styles.menuIcon}>
                            <Text style={styles.menuEmoji}>🚪</Text>
                        </View>
                        <Text style={[styles.menuText, styles.logoutText]}>Logout</Text>
                        <Text style={styles.chevronIcon}>›</Text>
                    </TouchableOpacity>
                </View>

                <View style={styles.bottomSpacer} />
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fdf3da',
    },
    scrollView: {
        flex: 1,
    },
    scrollContent: {
        paddingBottom: 20,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 20,
        paddingTop: 50,
        paddingBottom: 16,
    },
    backButton: {
        width: 40,
        height: 40,
        justifyContent: 'center',
    },
    backIcon: {
        fontSize: 32,
        color: '#99490c',
        fontWeight: '300',
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: '800',
        color: '#1a1a1a',
        flex: 1,
        textAlign: 'center',
        marginHorizontal: 10,
    },
    headerSpacer: {
        width: 40,
    },
    profileCard: {
        backgroundColor: '#ffffff',
        marginHorizontal: 20,
        borderRadius: 24,
        padding: 32,
        alignItems: 'center',
        marginBottom: 24,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.08,
        shadowRadius: 12,
        elevation: 4,
    },
    avatarContainer: {
        marginBottom: 16,
    },
    avatar: {
        width: 100,
        height: 100,
        borderRadius: 50,
        backgroundColor: '#f4d4a8',
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 4,
        borderColor: '#ffffff',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 4,
    },
    avatarText: {
        fontSize: 40,
        fontWeight: '800',
        color: '#99490c',
    },
    userName: {
        fontSize: 24,
        fontWeight: '800',
        color: '#1a1a1a',
        marginBottom: 8,
    },
    userEmail: {
        fontSize: 14,
        color: '#666666',
        marginBottom: 16,
    },
    membershipBadge: {
        backgroundColor: '#fff5e6',
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: '#d97706',
    },
    membershipText: {
        fontSize: 11,
        fontWeight: '800',
        color: '#d97706',
        letterSpacing: 0.5,
    },
    section: {
        paddingHorizontal: 20,
        marginBottom: 24,
    },
    sectionTitle: {
        fontSize: 12,
        fontWeight: '800',
        color: '#99490c',
        letterSpacing: 0.5,
        marginBottom: 12,
    },
    statsCard: {
        backgroundColor: '#ffffff',
        borderRadius: 16,
        padding: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 2,
    },
    statItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    statIcon: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: '#fdf3da',
        justifyContent: 'center',
        alignItems: 'center',
    },
    statEmoji: {
        fontSize: 20,
    },
    statInfo: {
        flex: 1,
    },
    statLabel: {
        fontSize: 14,
        fontWeight: '700',
        color: '#1a1a1a',
        marginBottom: 4,
    },
    statValue: {
        fontSize: 13,
        color: '#666666',
    },
    statProgress: {
        alignItems: 'flex-end',
    },
    progressBarSmall: {
        width: 80,
        height: 6,
        backgroundColor: '#f4d4a8',
        borderRadius: 3,
        overflow: 'hidden',
        marginBottom: 4,
    },
    progressFillSmall: {
        height: '100%',
        backgroundColor: '#d97706',
        borderRadius: 3,
    },
    statPercentage: {
        fontSize: 13,
        fontWeight: '800',
        color: '#1a1a1a',
    },
    divider: {
        height: 1,
        backgroundColor: '#f0f0f0',
        marginVertical: 16,
    },
    checkmarkContainer: {
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: '#4ade80',
        justifyContent: 'center',
        alignItems: 'center',
    },
    checkmark: {
        fontSize: 16,
        color: '#ffffff',
        fontWeight: '700',
    },
    menuItem: {
        backgroundColor: '#ffffff',
        borderRadius: 16,
        padding: 18,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        marginBottom: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 2,
    },
    logoutItem: {
        backgroundColor: '#fff5f5',
        borderWidth: 1,
        borderColor: '#fee',
    },
    menuIcon: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: '#fdf3da',
        justifyContent: 'center',
        alignItems: 'center',
    },
    menuEmoji: {
        fontSize: 20,
    },
    menuText: {
        flex: 1,
        fontSize: 15,
        fontWeight: '700',
        color: '#1a1a1a',
    },
    logoutText: {
        color: '#dc2626',
    },
    chevronIcon: {
        fontSize: 24,
        color: '#cccccc',
        fontWeight: '300',
    },
    bottomSpacer: {
        height: 40,
    },
});
