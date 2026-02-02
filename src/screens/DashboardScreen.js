import React, { useState, useEffect, useCallback } from 'react';
import { useFocusEffect } from '@react-navigation/native';

import {
    View,
    Text,
    ScrollView,
    TouchableOpacity,
    StyleSheet,
    ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import CourseCard from '../components/CourseCard';
import ProgressCard from '../components/ProgressCard';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import OfflineBanner from '../components/OfflineBanner';


export default function DashboardScreen({ navigation }) {
    const { user } = useAuth();
    const [courses, setCourses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [overallProgress, setOverallProgress] = useState({
        completed_days: 0,
        total_days: 0,
        progress: 0,
    });

    useFocusEffect(
        useCallback(() => {
            fetchDashboardData();
        }, [])
    );


    const fetchDashboardData = async () => {
        setLoading(true);
        try {
            const coursesRes = await api.get('/api/app-user/courses');
            const programs = coursesRes.data.data.training_programs || [];

            // Map programs to CourseCard format
            const mappedCourses = programs.map(p => ({
                id: p.id,
                title: p.title,
                lessons: p.total_days || 0,
                progress: p.progress || 0,
                status: p.status || 'start',
                image: p.image_url ? { uri: p.image_url } : require('../../assets/course2.png'),
            }));
            setCourses(mappedCourses);

            if (programs.length > 0) {
                const progressRes = await api.get(`/api/training-programs/${programs[0].id}/progress`);
                if (progressRes.data.success) {
                    setOverallProgress(progressRes.data.data);
                }
            }
        } catch (error) {
            console.error('Error fetching dashboard data:', error);
        } finally {
            setLoading(false);
        }
    };

    const getGreeting = () => {
        const hour = new Date().getHours();
        if (hour < 12) return 'GOOD MORNING';
        if (hour < 18) return 'GOOD AFTERNOON';
        return 'GOOD EVENING';
    };

    const handleCoursePress = (course) => {
        if (course.status === 'locked') return;
        navigation.navigate('My Courses', { programId: course.id });
    };

    if (loading) {
        return (
            <View style={styles.loaderContainer}>
                <ActivityIndicator size="large" color="#d97706" />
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
                    <View>
                        <Text style={styles.greeting}>{getGreeting()}</Text>
                        <Text style={styles.userName}>{user?.name || 'Alex Sterling'}</Text>
                    </View>
                    <TouchableOpacity style={styles.notificationButton}>
                        <View style={styles.notificationDot} />
                        <Text style={styles.notificationIcon}>🔔</Text>
                    </TouchableOpacity>
                </View>

                {/* Overall Progress Card */}
                <ProgressCard
                    completed={overallProgress.completed_days}
                    total={overallProgress.total_days}
                    percentage={overallProgress.progress}
                />

                {/* Course Modules Section */}
                <View style={styles.coursesHeader}>
                    <Text style={styles.coursesTitle}>Your Course Modules</Text>
                    <TouchableOpacity>
                        <Text style={styles.viewAllText}>View All</Text>
                    </TouchableOpacity>
                </View>

                {/* Course Cards */}
                <View style={styles.coursesList}>
                    {courses.map((course) => (
                        <CourseCard
                            key={course.id}
                            course={course}
                            onPress={() => handleCoursePress(course)}
                        />
                    ))}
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
    loaderContainer: {
        flex: 1,
        backgroundColor: '#fdf3da',
        justifyContent: 'center',
        alignItems: 'center',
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
        paddingBottom: 24,
    },
    greeting: {
        fontSize: 12,
        color: '#99490c',
        fontWeight: '800',
        letterSpacing: 0.8,
        marginBottom: 4,
    },
    userName: {
        fontSize: 26,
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
    coursesHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        marginTop: 24,
        marginBottom: 16,
    },
    coursesTitle: {
        fontSize: 18,
        fontWeight: '800',
        color: '#99490c',
    },
    viewAllText: {
        fontSize: 14,
        fontWeight: '700',
        color: '#d97706',
    },
    coursesList: {
        paddingHorizontal: 20,
        gap: 16,
    },
    bottomSpacer: {
        height: 40,
    },
});
