import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Image } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

export default function CourseCard({ course, onPress }) {
    const isLocked = course.status === 'locked';
    const isInProgress = course.status === 'in-progress';

    return (
        <TouchableOpacity
            style={styles.container}
            onPress={onPress}
            activeOpacity={isLocked ? 1 : 0.7}
            disabled={isLocked}
        >
            <View style={styles.card}>
                <View style={styles.content}>
                    <View style={styles.info}>
                        <Text style={styles.title}>{course.title}</Text>
                        <Text style={styles.lessons}>
                            {course.lessons} Lessons • {course.progress}% Complete
                        </Text>
                    </View>

                    {isInProgress && (
                        <TouchableOpacity style={styles.continueButton} onPress={onPress}>
                            <LinearGradient
                                colors={['#e4630a', '#d97706']}
                                start={{ x: 0, y: 0 }}
                                end={{ x: 1, y: 0 }}
                                style={styles.continueGradient}
                            >
                                <View style={styles.playIcon}>
                                    <Text style={styles.playIconText}>▶</Text>
                                </View>
                                <Text style={styles.continueText}>Continue</Text>
                            </LinearGradient>
                        </TouchableOpacity>
                    )}

                    {course.status === 'locked' && (
                        <TouchableOpacity style={styles.lockedButton} disabled>
                            <View style={styles.lockIcon}>
                                <Text style={styles.lockIconText}>🔒</Text>
                            </View>
                            <Text style={styles.lockedText}>Locked</Text>
                        </TouchableOpacity>
                    )}

                    {!isInProgress && !isLocked && (
                        <TouchableOpacity style={styles.startButton} onPress={onPress}>
                            <View style={styles.lockIcon}>
                                <Text style={styles.lockIconText}>🔒</Text>
                            </View>
                            <Text style={styles.startText}>Start</Text>
                        </TouchableOpacity>
                    )}
                </View>

                <View style={styles.imageContainer}>
                    <Image
                        source={course.image}
                        style={styles.image}
                        resizeMode="cover"
                    />
                </View>
            </View>
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    container: {
        marginBottom: 16,
    },
    card: {
        backgroundColor: '#ffffff',
        borderRadius: 16,
        padding: 16,
        flexDirection: 'row',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 2,
    },
    content: {
        flex: 1,
        justifyContent: 'space-between',
        paddingRight: 12,
    },
    info: {
        marginBottom: 12,
    },
    title: {
        fontSize: 18,
        fontWeight: '700',
        color: '#1a1a1a',
        marginBottom: 6,
    },
    lessons: {
        fontSize: 13,
        color: '#666666',
        fontWeight: '500',
    },
    continueButton: {
        borderRadius: 20,
        overflow: 'hidden',
        alignSelf: 'flex-start',
    },
    continueGradient: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 8,
        paddingHorizontal: 16,
        gap: 6,
    },
    playIcon: {
        width: 20,
        height: 20,
        borderRadius: 10,
        backgroundColor: 'rgba(255, 255, 255, 0.3)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    playIconText: {
        fontSize: 8,
        color: '#ffffff',
        marginLeft: 1,
    },
    continueText: {
        fontSize: 14,
        fontWeight: '700',
        color: '#ffffff',
    },
    startButton: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#1a1a1a',
        paddingVertical: 8,
        paddingHorizontal: 16,
        borderRadius: 20,
        alignSelf: 'flex-start',
        gap: 6,
    },
    startText: {
        fontSize: 14,
        fontWeight: '700',
        color: '#ffffff',
    },
    lockedButton: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#e8e8e8',
        paddingVertical: 8,
        paddingHorizontal: 16,
        borderRadius: 20,
        alignSelf: 'flex-start',
        gap: 6,
    },
    lockIcon: {
        width: 20,
        height: 20,
        justifyContent: 'center',
        alignItems: 'center',
    },
    lockIconText: {
        fontSize: 12,
    },
    lockedText: {
        fontSize: 14,
        fontWeight: '700',
        color: '#999999',
    },
    imageContainer: {
        width: 80,
        height: 80,
        borderRadius: 12,
        overflow: 'hidden',
    },
    image: {
        width: '100%',
        height: '100%',
    },
});
