import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

export default function LessonItem({ lesson, onPress }) {
    const isLocked = lesson.locked;
    const isCompleted = lesson.status === 'completed';
    const isInProgress = lesson.status === 'in-progress';

    return (
        <TouchableOpacity
            style={[styles.container, isLocked && styles.containerLocked]}
            onPress={onPress}
            activeOpacity={isLocked ? 1 : 0.7}
            disabled={isLocked}
        >
            <View style={styles.content}>
                <View style={styles.iconContainer}>
                    {isCompleted && (
                        <View style={styles.completedIcon}>
                            <Text style={styles.checkmark}>✓</Text>
                        </View>
                    )}
                    {isInProgress && (
                        <View style={styles.playIconContainer}>
                            <Text style={styles.playIcon}>▶</Text>
                        </View>
                    )}
                    {isLocked && (
                        <View style={styles.lockIconContainer}>
                            <Text style={styles.lockIcon}>🔒</Text>
                        </View>
                    )}
                </View>

                <View style={styles.info}>
                    <Text style={[styles.title, isLocked && styles.titleLocked]}>
                        {lesson.number}: {lesson.title}
                    </Text>
                    <View style={styles.footer}>
                        <View style={styles.durationContainer}>
                            <Text style={styles.clockIcon}>🕐</Text>
                            <Text style={[styles.duration, isLocked && styles.durationLocked]}>
                                {lesson.duration}
                            </Text>
                        </View>
                        {isInProgress && (
                            <View style={styles.progressBadge}>
                                <Text style={styles.progressText}>IN PROGRESS</Text>
                            </View>
                        )}
                    </View>
                </View>

                <View style={styles.arrow}>
                    <Text style={[styles.arrowIcon, isLocked && styles.arrowIconLocked]}>
                        ›
                    </Text>
                </View>
            </View>

            {isInProgress && lesson.progress && (
                <View style={styles.progressBarContainer}>
                    <LinearGradient
                        colors={['#e4630a', '#d97706']}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 0 }}
                        style={[styles.progressBar, { width: `${lesson.progress}%` }]}
                    />
                </View>
            )}
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    container: {
        backgroundColor: '#ffffff',
        borderRadius: 16,
        padding: 16,
        marginBottom: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
        elevation: 1,
    },
    containerLocked: {
        backgroundColor: '#f9f9f9',
    },
    content: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    iconContainer: {
        width: 40,
        height: 40,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    completedIcon: {
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: '#d97706',
        justifyContent: 'center',
        alignItems: 'center',
    },
    checkmark: {
        fontSize: 16,
        color: '#ffffff',
        fontWeight: '700',
    },
    playIconContainer: {
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: '#fdf3da',
        justifyContent: 'center',
        alignItems: 'center',
    },
    playIcon: {
        fontSize: 12,
        color: '#d97706',
        marginLeft: 2,
    },
    lockIconContainer: {
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: '#e8e8e8',
        justifyContent: 'center',
        alignItems: 'center',
    },
    lockIcon: {
        fontSize: 16,
    },
    info: {
        flex: 1,
    },
    title: {
        fontSize: 15,
        fontWeight: '600',
        color: '#1a1a1a',
        marginBottom: 6,
    },
    titleLocked: {
        color: '#999999',
    },
    footer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    durationContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    clockIcon: {
        fontSize: 12,
    },
    duration: {
        fontSize: 13,
        color: '#666666',
        fontWeight: '500',
    },
    durationLocked: {
        color: '#999999',
    },
    progressBadge: {
        backgroundColor: '#fff5e6',
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 4,
    },
    progressText: {
        fontSize: 10,
        fontWeight: '700',
        color: '#d97706',
        letterSpacing: 0.3,
    },
    arrow: {
        width: 24,
        height: 24,
        justifyContent: 'center',
        alignItems: 'center',
    },
    arrowIcon: {
        fontSize: 24,
        color: '#cccccc',
        fontWeight: '300',
    },
    arrowIconLocked: {
        color: '#e8e8e8',
    },
    progressBarContainer: {
        height: 4,
        backgroundColor: '#f4d4a8',
        borderRadius: 2,
        overflow: 'hidden',
        marginTop: 12,
    },
    progressBar: {
        height: '100%',
        borderRadius: 2,
    },
});
