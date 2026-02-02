import React, { useState, useEffect, useCallback } from 'react';
import { useFocusEffect } from '@react-navigation/native';

import {
    View,
    Text,
    ScrollView,
    TouchableOpacity,
    StyleSheet,
    Image,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import api from '../services/api';
import OfflineBanner from '../components/OfflineBanner';


export default function MyCoursesScreen({ navigation }) {
    const [courses, setCourses] = useState([]);
    const [trainingPrograms, setTrainingPrograms] = useState([]);
    const [selectedProgram, setSelectedProgram] = useState(null);
    const [dailyLessons, setDailyLessons] = useState([]);
    const [progress, setProgress] = useState({ progress: 0, completed_days: 0, total_days: 0 });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const [revisionItems, setRevisionItems] = useState([]);

    useFocusEffect(
        useCallback(() => {
            fetchInitialData();
        }, [])
    );


    const fetchInitialData = async () => {
        setLoading(true);
        setError(null);
        try {
            const coursesRes = await api.get('/api/app-user/courses');
            if (coursesRes.data.success) {
                const programs = coursesRes.data.data.training_programs || [];
                setTrainingPrograms(programs);
                setCourses(coursesRes.data.data.courses || []);

                if (programs.length > 0) {
                    const activeProgram = programs[0];
                    setSelectedProgram(activeProgram);
                    await fetchProgramDetails(activeProgram.id);
                }
            }
        } catch (err) {
            console.error('Error fetching courses:', err);
            setError('Failed to load courses. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const fetchProgramDetails = async (programId) => {
        try {
            const [daysRes, progressRes] = await Promise.all([
                api.get(`/api/training-programs/${programId}/days`),
                api.get(`/api/training-programs/${programId}/progress`)
            ]);

            if (daysRes.data.success) {
                const allDays = daysRes.data.data;
                setDailyLessons(allDays);

                // Extract revision and exam items
                const revisions = allDays.filter(d => d.is_revision || d.is_exam).map(d => ({
                    id: d.id,
                    title: d.title,
                    icon: d.is_exam ? '📋' : '📝',
                    day_number: d.day_number,
                    is_locked: d.is_locked
                }));
                setRevisionItems(revisions);
            }
            if (progressRes.data.success) {
                setProgress(progressRes.data.data);
            }
        } catch (err) {
            console.error('Error fetching program details:', err);
        }
    };

    const handleLessonPress = (lesson) => {
        if (lesson.is_locked) return;
        navigation.navigate('Module', {
            dayId: lesson.id,
            dayNumber: lesson.day_number,
            title: lesson.title,
            programId: selectedProgram.id
        });
    };

    if (loading) {
        return (
            <View style={[styles.container, styles.centered]}>
                <Text style={styles.loadingText}>Loading your courses...</Text>
            </View>
        );
    }

    if (error) {
        return (
            <View style={[styles.container, styles.centered]}>
                <Text style={styles.errorText}>{error}</Text>
                <TouchableOpacity style={styles.retryButton} onPress={fetchInitialData}>
                    <Text style={styles.retryText}>Retry</Text>
                </TouchableOpacity>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <OfflineBanner />
            <ScrollView
                style={styles.scrollView}
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
            >
                {/* Header */}
                <View style={styles.header}>
                    <View style={styles.headerLeft}>
                        <View style={styles.shieldIcon}>
                            <Text style={styles.shieldEmoji}>🛡️</Text>
                        </View>
                        <Text style={styles.headerTitle}>My Courses</Text>
                    </View>
                    <TouchableOpacity style={styles.notificationButton}>
                        <View style={styles.notificationDot} />
                        <Text style={styles.notificationIcon}>🔔</Text>
                    </TouchableOpacity>
                </View>

                {/* Current Training Hero Card */}
                {selectedProgram && (
                    <View style={styles.heroCard}>
                        {selectedProgram.image_url ? (
                            <Image
                                source={{ uri: selectedProgram.image_url }}
                                style={styles.heroBackground}
                            />
                        ) : (
                            <Image
                                source={require('../../assets/course2.png')}
                                style={styles.heroBackground}
                            />
                        )}
                        <LinearGradient
                            colors={['rgba(0,0,0,0.6)', 'rgba(0,0,0,0.3)']}
                            style={styles.heroOverlay}
                        >
                            <View style={styles.premiumBadge}>
                                <Text style={styles.premiumBadgeText}>{selectedProgram.status?.toUpperCase() || 'PREMIUM TRAINING'}</Text>
                            </View>
                            <Text style={styles.heroTitle}>{selectedProgram.title}</Text>
                            <View style={styles.heroFooter}>
                                <View>
                                    <Text style={styles.dayText}>Day {progress.completed_days} of {progress.total_days}</Text>
                                    <View style={styles.progressBar}>
                                        <View style={[styles.progressFill, { width: `${progress.progress}%` }]} />
                                    </View>
                                </View>
                                <View style={styles.percentageBox}>
                                    <Text style={styles.percentageText}>{progress.progress.toFixed(0)}% Complete</Text>
                                </View>
                            </View>
                        </LinearGradient>
                    </View>
                )}

                {/* Daily Learning Section */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Daily Learning</Text>

                    {dailyLessons.length === 0 ? (
                        <Text style={styles.emptyText}>No training days available for this program.</Text>
                    ) : (
                        dailyLessons.map((lesson) => (
                            <TouchableOpacity
                                key={lesson.id}
                                style={[
                                    styles.lessonCard,
                                    !lesson.is_locked && styles.lessonCardActive,
                                ]}
                                disabled={lesson.is_locked}
                                activeOpacity={0.7}
                                onPress={() => handleLessonPress(lesson)}
                            >
                                <View style={styles.lessonLeft}>
                                    <View style={[
                                        styles.lessonIcon,
                                        lesson.is_completed && styles.lessonIconCompleted,
                                        lesson.is_locked && styles.lessonIconLocked,
                                    ]}>
                                        {lesson.is_completed && <Text style={styles.checkmark}>✓</Text>}
                                        {lesson.is_locked && <Text style={styles.lockIcon}>🔒</Text>}
                                        {!lesson.is_locked && !lesson.is_completed && <Text style={styles.shieldIconSmall}>🛡️</Text>}
                                    </View>
                                    <View style={lesson.is_locked ? styles.lessonInfoLocked : styles.lessonInfo}>
                                        <Text style={[
                                            styles.lessonTitle,
                                            lesson.is_locked && styles.lessonTitleLocked,
                                        ]}>
                                            Day {lesson.day_number}: {lesson.title}
                                        </Text>
                                        <Text style={[
                                            styles.lessonSubtitle,
                                            lesson.is_locked && styles.lessonSubtitleLocked,
                                        ]}>
                                            {lesson.is_completed ? 'Completed' : (lesson.is_locked ? 'Locked' : 'Available')}
                                        </Text>
                                    </View>
                                </View>

                                {!lesson.is_locked && (
                                    <View style={styles.viewMaterialButton}>
                                        <Text style={styles.viewMaterialText}>View Material</Text>
                                        <Text style={styles.arrowIcon}>→</Text>
                                    </View>
                                )}

                                {lesson.is_locked && (
                                    <Text style={styles.chevronIcon}>›</Text>
                                )}
                            </TouchableOpacity>
                        ))
                    )}
                </View>

                {/* Revision & Exam Prep */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Revision & Exam Prep</Text>
                    {revisionItems.length === 0 ? (
                        <Text style={styles.emptyText}>No revision or exam items assigned yet.</Text>
                    ) : (
                        <View style={styles.revisionGrid}>
                            {revisionItems.map((item) => (
                                <TouchableOpacity
                                    key={item.id}
                                    style={[styles.revisionCard, item.is_locked && { opacity: 0.5 }]}
                                    onPress={() => !item.is_locked && handleLessonPress(item)}
                                    disabled={item.is_locked}
                                >
                                    <View style={styles.revisionIcon}>
                                        <Text style={styles.revisionEmoji}>{item.icon}</Text>
                                    </View>
                                    <Text style={styles.revisionTitle}>{item.title}</Text>
                                </TouchableOpacity>
                            ))}
                        </View>
                    )}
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
    centered: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    loadingText: {
        marginTop: 20,
        fontSize: 16,
        color: '#99490c',
        fontWeight: '600',
    },
    errorText: {
        fontSize: 16,
        color: '#e4630a',
        textAlign: 'center',
        paddingHorizontal: 40,
        marginBottom: 20,
    },
    retryButton: {
        backgroundColor: '#e4630a',
        paddingHorizontal: 24,
        paddingVertical: 12,
        borderRadius: 10,
    },
    retryText: {
        color: '#ffffff',
        fontWeight: '700',
    },
    emptyText: {
        textAlign: 'center',
        color: '#999999',
        marginTop: 20,
        fontSize: 14,
    },
    scrollView: {
        flex: 1,
    },
    scrollContent: {
        paddingBottom: 20,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingTop: 60,
        paddingBottom: 20,
    },
    headerLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    shieldIcon: {
        width: 32,
        height: 32,
        justifyContent: 'center',
        alignItems: 'center',
    },
    shieldEmoji: {
        fontSize: 24,
    },
    headerTitle: {
        fontSize: 20,
        fontWeight: '800',
        color: '#1a1a1a',
    },
    notificationButton: {
        width: 48,
        height: 48,
        backgroundColor: '#ffffff',
        borderRadius: 24,
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.05,
        shadowRadius: 10,
        elevation: 3,
        position: 'relative',
    },
    notificationIcon: {
        fontSize: 22,
    },
    notificationDot: {
        position: 'absolute',
        top: 14,
        right: 14,
        width: 9,
        height: 9,
        borderRadius: 4.5,
        backgroundColor: '#e4630a',
        borderWidth: 1.5,
        borderColor: '#ffffff',
        zIndex: 1,
    },
    heroCard: {
        marginHorizontal: 20,
        height: 180,
        borderRadius: 20,
        overflow: 'hidden',
        marginBottom: 24,
    },
    heroBackground: {
        width: '100%',
        height: '100%',
        position: 'absolute',
    },
    heroOverlay: {
        flex: 1,
        padding: 20,
        justifyContent: 'space-between',
    },
    premiumBadge: {
        backgroundColor: '#e4630a',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 6,
        alignSelf: 'flex-start',
    },
    premiumBadgeText: {
        fontSize: 10,
        fontWeight: '800',
        color: '#ffffff',
        letterSpacing: 0.5,
    },
    heroTitle: {
        fontSize: 22,
        fontWeight: '800',
        color: '#ffffff',
        marginTop: 8,
    },
    heroFooter: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-end',
    },
    dayText: {
        fontSize: 12,
        color: '#ffffff',
        marginBottom: 8,
        fontWeight: '600',
    },
    progressBar: {
        width: 120,
        height: 6,
        backgroundColor: 'rgba(255,255,255,0.3)',
        borderRadius: 3,
        overflow: 'hidden',
    },
    progressFill: {
        height: '100%',
        backgroundColor: '#d97706',
        borderRadius: 3,
    },
    percentageBox: {
        backgroundColor: '#d97706',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 8,
    },
    percentageText: {
        fontSize: 12,
        fontWeight: '800',
        color: '#ffffff',
    },
    section: {
        paddingHorizontal: 20,
        marginBottom: 24,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: '800',
        color: '#1a1a1a',
        marginBottom: 16,
    },
    lessonCard: {
        backgroundColor: '#ffffff',
        borderRadius: 16,
        padding: 16,
        marginBottom: 12,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 2,
    },
    lessonCardActive: {
        borderWidth: 2,
        borderColor: '#d97706',
    },
    lessonLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
        gap: 12,
    },
    lessonIcon: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: '#fdf3da',
        justifyContent: 'center',
        alignItems: 'center',
    },
    lessonIconCompleted: {
        backgroundColor: '#4ade80',
    },
    lessonIconLocked: {
        backgroundColor: '#e8e8e8',
    },
    checkmark: {
        fontSize: 18,
        color: '#ffffff',
        fontWeight: '700',
    },
    lockIcon: {
        fontSize: 16,
    },
    shieldIconSmall: {
        fontSize: 20,
    },
    lessonInfo: {
        flex: 1,
    },
    lessonInfoLocked: {
        flex: 1,
    },
    lessonTitle: {
        fontSize: 15,
        fontWeight: '700',
        color: '#1a1a1a',
        marginBottom: 4,
    },
    lessonTitleLocked: {
        color: '#999999',
    },
    lessonSubtitle: {
        fontSize: 13,
        color: '#666666',
    },
    lessonSubtitleLocked: {
        color: '#999999',
    },
    viewMaterialButton: {
        backgroundColor: '#d97706',
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 14,
        paddingVertical: 8,
        borderRadius: 8,
        gap: 6,
    },
    viewMaterialText: {
        fontSize: 13,
        fontWeight: '700',
        color: '#ffffff',
    },
    arrowIcon: {
        fontSize: 14,
        color: '#ffffff',
        fontWeight: '700',
    },
    chevronIcon: {
        fontSize: 24,
        color: '#cccccc',
        fontWeight: '300',
    },
    revisionGrid: {
        flexDirection: 'row',
        gap: 12,
    },
    revisionCard: {
        flex: 1,
        backgroundColor: '#1a1a1a',
        borderRadius: 16,
        padding: 20,
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: 120,
    },
    revisionIcon: {
        width: 48,
        height: 48,
        borderRadius: 24,
        backgroundColor: 'rgba(255,255,255,0.1)',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 12,
    },
    revisionEmoji: {
        fontSize: 24,
    },
    revisionTitle: {
        fontSize: 14,
        fontWeight: '700',
        color: '#ffffff',
        textAlign: 'center',
    },
    bottomSpacer: {
        height: 40,
    },
});
