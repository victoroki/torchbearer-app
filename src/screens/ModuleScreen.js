import React, { useState, useEffect, useCallback } from 'react';
import { useFocusEffect } from '@react-navigation/native';

import {
    View,
    Text,
    ScrollView,
    TouchableOpacity,
    StyleSheet,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import api from '../services/api';
import LessonItem from '../components/LessonItem';
import OfflineBanner from '../components/OfflineBanner';


export default function ModuleScreen({ route, navigation }) {
    const { dayId, dayNumber, title, programId } = route.params;
    const [materials, setMaterials] = useState([]);
    const [loading, setLoading] = useState(true);
    const [progress, setProgress] = useState({ progress: 0 });

    useFocusEffect(
        useCallback(() => {
            fetchData();
        }, [dayId])
    );


    const fetchData = async () => {
        setLoading(true);
        try {
            const [materialsRes, progressRes] = await Promise.all([
                api.get(`/api/training-days/${dayId}/materials`),
                api.get(`/api/training-programs/${programId}/progress`)
            ]);

            if (materialsRes.data.success) {
                // Map materials to lesson format for UI
                const mappedMaterials = materialsRes.data.data.map((m, index) => ({
                    id: m.id,
                    number: (index + 1).toString().padStart(2, '0'),
                    title: m.title,
                    duration: m.size || 'N/A',
                    status: m.is_completed ? 'completed' : 'available',
                    locked: false, // For now assuming all materials in an unlocked day are accessible
                    type: m.type,
                    file_url: m.file_url
                }));
                setMaterials(mappedMaterials);
            }

            if (progressRes.data.success) {
                setProgress(progressRes.data.data);
            }
        } catch (error) {
            console.error('Error fetching module data:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleLessonPress = (material) => {
        navigation.navigate('MaterialViewer', { material, dayId });
    };

    const handleResumePress = () => {
        const nextMaterial = materials.find(m => m.status !== 'completed') || materials[0];
        if (nextMaterial) {
            handleLessonPress(nextMaterial);
        }
    };

    if (loading) {
        return (
            <View style={[styles.container, styles.centered]}>
                <Text style={styles.loadingText}>Loading materials...</Text>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <OfflineBanner />
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity
                    style={styles.backButton}
                    onPress={() => navigation.goBack()}
                >
                    <Text style={styles.backIcon}>‹</Text>
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Day {dayNumber}: {title}</Text>
                <View style={styles.headerSpacer} />
            </View>

            <ScrollView
                style={styles.scrollView}
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
            >
                {/* Progress Section */}
                <View style={styles.progressSection}>
                    <Text style={styles.progressLabel}>PROGRAM PROGRESS</Text>
                    <Text style={styles.progressPercentage}>{progress.progress.toFixed(1)}% Complete</Text>
                    <View style={styles.progressBarContainer}>
                        <View style={[styles.progressBar, { width: `${progress.progress}%` }]} />
                    </View>
                </View>

                {/* Lessons Section */}
                <View style={styles.lessonsSection}>
                    <Text style={styles.lessonsTitle}>Day Materials</Text>
                    <Text style={styles.lessonsSubtitle}>
                        Access your videos, documents and resources.
                    </Text>

                    <View style={styles.lessonsList}>
                        {materials.map((material) => (
                            <LessonItem
                                key={material.id}
                                lesson={material}
                                onPress={() => handleLessonPress(material)}
                            />
                        ))}
                    </View>
                </View>

                {/* Resume Button */}
                {materials.length > 0 && materials.some(m => m.status !== 'completed') && (
                    <TouchableOpacity
                        style={styles.resumeButton}
                        onPress={handleResumePress}
                    >
                        <LinearGradient
                            colors={['#e4630a', '#d97706']}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 0 }}
                            style={styles.resumeGradient}
                        >
                            <View style={styles.resumeContent}>
                                <View style={styles.playIconContainer}>
                                    <Text style={styles.playIcon}>▶</Text>
                                </View>
                                <View style={styles.resumeTextContainer}>
                                    <Text style={styles.resumeButtonText}>CONTINUE LEARNING</Text>
                                    <Text style={styles.resumeLessonText}>
                                        {materials.find(m => m.status !== 'completed')?.title}
                                    </Text>
                                </View>
                                <Text style={styles.arrowIcon}>→</Text>
                            </View>
                        </LinearGradient>
                    </TouchableOpacity>
                )}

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
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 20,
        paddingTop: 50,
        paddingBottom: 16,
        backgroundColor: '#fdf3da',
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
        fontSize: 16,
        fontWeight: '700',
        color: '#99490c',
        flex: 1,
        textAlign: 'center',
        marginHorizontal: 10,
    },
    headerSpacer: {
        width: 40,
    },
    scrollView: {
        flex: 1,
    },
    scrollContent: {
        paddingBottom: 20,
    },
    progressSection: {
        paddingHorizontal: 20,
        paddingVertical: 20,
    },
    progressLabel: {
        fontSize: 11,
        fontWeight: '600',
        color: '#99490c',
        letterSpacing: 0.5,
        marginBottom: 4,
    },
    progressPercentage: {
        fontSize: 16,
        fontWeight: '700',
        color: '#99490c',
        marginBottom: 12,
    },
    progressBarContainer: {
        height: 6,
        backgroundColor: '#f4d4a8',
        borderRadius: 3,
        overflow: 'hidden',
    },
    progressBar: {
        height: '100%',
        backgroundColor: '#d97706',
        borderRadius: 3,
    },
    lessonsSection: {
        paddingHorizontal: 20,
        marginTop: 16,
    },
    lessonsTitle: {
        fontSize: 20,
        fontWeight: '700',
        color: '#99490c',
        marginBottom: 4,
    },
    lessonsSubtitle: {
        fontSize: 14,
        color: '#99490c',
        opacity: 0.7,
        marginBottom: 20,
    },
    lessonsList: {
        gap: 12,
    },
    resumeButton: {
        marginHorizontal: 20,
        marginTop: 24,
        borderRadius: 16,
        overflow: 'hidden',
    },
    resumeGradient: {
        paddingVertical: 18,
        paddingHorizontal: 20,
    },
    resumeContent: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    playIconContainer: {
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: 'rgba(255, 255, 255, 0.3)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    playIcon: {
        fontSize: 14,
        color: '#ffffff',
        marginLeft: 2,
    },
    resumeTextContainer: {
        flex: 1,
    },
    resumeButtonText: {
        fontSize: 12,
        fontWeight: '700',
        color: '#ffffff',
        letterSpacing: 0.5,
        marginBottom: 2,
    },
    resumeLessonText: {
        fontSize: 14,
        fontWeight: '600',
        color: '#ffffff',
    },
    arrowIcon: {
        fontSize: 20,
        color: '#ffffff',
        fontWeight: '700',
    },
    bottomSpacer: {
        height: 20,
    },
});
