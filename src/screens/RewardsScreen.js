import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    ScrollView,
    TouchableOpacity,
    StyleSheet,
    Share,
    Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function RewardsScreen({ navigation }) {
    const { user } = useAuth();
    const [eligibility, setEligibility] = useState({ eligible: false, completed_days: 0, total_days: 0 });
    const [loading, setLoading] = useState(true);
    const [program, setProgram] = useState(null);
    const [achievements, setAchievements] = useState([]);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        setLoading(true);
        try {
            const coursesRes = await api.get('/api/app-user/courses');
            if (coursesRes.data.success) {
                const programs = coursesRes.data.data.training_programs || [];
                if (programs.length > 0) {
                    const activeProgram = programs[0];
                    setProgram(activeProgram);
                    const eligibilityRes = await api.get(`/api/training-programs/${activeProgram.id}/certificate-eligibility`);
                    if (eligibilityRes.data.success) {
                        setEligibility(eligibilityRes.data.data);
                    }
                }
            }
        } catch (error) {
            console.error('Error fetching rewards data:', error);
        } finally {
            setLoading(false);
        }
    };

    const [certificates, setCertificates] = useState([
        {
            id: 1,
            title: 'Professional Training Certificate',
            subtitle: 'Premium Certificate',
            issueDate: 'Pending',
            status: 'available',
        },
    ]);

    const handleDownloadCertificate = (cert) => {
        Alert.alert(
            'Download Certificate',
            `Download ${cert.title}?`,
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Download', onPress: () => {
                        Alert.alert('Success', 'Certificate downloaded successfully!');
                    }
                },
            ]
        );
    };

    const handleShareCertificate = async (cert) => {
        try {
            await Share.share({
                message: `I've completed ${cert.title}! 🎓`,
            });
        } catch (error) {
            console.error(error);
        }
    };

    const handleRegisterCertificate = async () => {
        if (!eligibility.eligible) {
            Alert.alert('Not Eligible', 'You must complete all training days to register for a certificate.');
            return;
        }

        try {
            const response = await api.post('/api/certificates/register', {
                recipient_name: user.name,
                recipient_email: user.email,
                training_program_id: program.id,
                app_user_id: user.id
            });
            if (response.data.success) {
                Alert.alert('Success', 'Certificate registration successful! You will receive your certificate soon.');
            }
        } catch (error) {
            console.error('Registration error:', error);
            Alert.alert('Error', 'Certificate registration failed. Please try again.');
        }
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
                    <Text style={styles.headerTitle}>Certificates and Rewards</Text>
                    <TouchableOpacity style={styles.shareButton}>
                        <Text style={styles.shareIcon}>⚡</Text>
                    </TouchableOpacity>
                </View>

                {/* Completion Badge */}
                <View style={styles.badgeCard}>
                    <View style={styles.badgeIcon}>
                        <Text style={styles.badgeEmoji}>{eligibility.eligible ? '🏆' : '⏳'}</Text>
                    </View>
                    <Text style={styles.badgeTitle}>
                        {eligibility.eligible ? 'Training Program Complete' : 'Training In Progress'}
                    </Text>
                    <Text style={styles.badgeSubtitle}>
                        {eligibility.eligible ? 'You have finished all required days!' : `Complete ${eligibility.total_days - eligibility.completed_days} more days to unlock your certificate.`}
                    </Text>

                    <View style={styles.progressSection}>
                        <View style={styles.progressHeader}>
                            <Text style={styles.progressLabel}>PROGRESS</Text>
                            <Text style={styles.progressPercentage}>
                                {eligibility.total_days > 0 ? ((eligibility.completed_days / eligibility.total_days) * 100).toFixed(0) : 0}%
                            </Text>
                        </View>
                        <View style={styles.progressBarContainer}>
                            <LinearGradient
                                colors={['#e4630a', '#d97706']}
                                start={{ x: 0, y: 0 }}
                                end={{ x: 1, y: 0 }}
                                style={[styles.progressBarFill, { width: eligibility.total_days > 0 ? `${(eligibility.completed_days / eligibility.total_days) * 100}%` : '0%' }]}
                            />
                        </View>
                        <Text style={styles.progressNote}>
                            {eligibility.eligible ? "You've earned your digital certificate!" : "Keep learning to earn your certificate."}
                        </Text>
                    </View>
                </View>

                {/* Certificate Registration CTA */}
                <View style={[styles.ctaCard, !eligibility.eligible && { opacity: 0.7 }]}>
                    <View style={styles.trophyContainer}>
                        <Text style={styles.trophyEmoji}>🏆</Text>
                    </View>
                    <Text style={styles.ctaTitle}>Claim Your Official Certification</Text>
                    <Text style={styles.ctaSubtitle}>
                        Register your details to finalize your professional certificate and share your achievement.
                    </Text>
                    <TouchableOpacity
                        style={styles.registerButton}
                        onPress={handleRegisterCertificate}
                        disabled={!eligibility.eligible}
                    >
                        <LinearGradient
                            colors={eligibility.eligible ? ['#e4630a', '#d97706'] : ['#cccccc', '#aaaaaa']}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 0 }}
                            style={styles.registerGradient}
                        >
                            <Text style={styles.registerButtonText}>
                                {eligibility.eligible ? 'Certificate Registration' : 'Locked'}
                            </Text>
                        </LinearGradient>
                    </TouchableOpacity>
                </View>

                {/* Certificates List */}
                {eligibility.eligible && (
                    <View style={styles.section}>
                        {certificates.map((cert) => (
                            <View key={cert.id} style={styles.certificateCard}>
                                {/* Certificate Preview */}
                                <View style={styles.certificatePreview}>
                                    <View style={styles.certificateContent}>
                                        <View style={styles.certificateBorder}>
                                            <View style={styles.certificateHeader}>
                                                <Text style={styles.certificateLogo}>🏆</Text>
                                                <Text style={styles.certificateLogoText}>CERTIFICATE</Text>
                                            </View>
                                            <View style={styles.certificateBody}>
                                                <Text style={styles.certificateLabel}>Certificate of Completion</Text>
                                                <Text style={styles.certificateName}>{user?.name || 'Alex Sterling'}</Text>
                                                <Text style={styles.certificateDescription}>
                                                    Has successfully completed the
                                                </Text>
                                                <Text style={styles.certificateCourse}>{program?.title || 'Premium Training Program'}</Text>
                                            </View>
                                        </View>
                                    </View>
                                </View>

                                {/* Certificate Info */}
                                <View style={styles.certificateInfo}>
                                    <View>
                                        <Text style={styles.certificateType}>{cert.subtitle}</Text>
                                        <Text style={styles.certificateTitle}>{cert.title}</Text>
                                        <Text style={styles.certificateDate}>Issued on {cert.issueDate}</Text>
                                    </View>
                                </View>

                                {/* Action Buttons */}
                                <View style={styles.certificateActions}>
                                    <TouchableOpacity
                                        style={styles.downloadButton}
                                        onPress={() => handleDownloadCertificate(cert)}
                                    >
                                        <LinearGradient
                                            colors={['#e4630a', '#d97706']}
                                            start={{ x: 0, y: 0 }}
                                            end={{ x: 1, y: 0 }}
                                            style={styles.downloadGradient}
                                        >
                                            <Text style={styles.downloadIcon}>⬇</Text>
                                            <Text style={styles.downloadText}>Download</Text>
                                        </LinearGradient>
                                    </TouchableOpacity>
                                    <TouchableOpacity
                                        style={styles.shareButtonSmall}
                                        onPress={() => handleShareCertificate(cert)}
                                    >
                                        <Text style={styles.shareIconSmall}>📤</Text>
                                    </TouchableOpacity>
                                </View>
                            </View>
                        ))}
                    </View>
                )}

                {/* Achievements */}
                <View style={styles.section}>
                    {achievements.map((achievement) => (
                        <TouchableOpacity
                            key={achievement.id}
                            style={styles.achievementCard}
                            activeOpacity={0.7}
                        >
                            <View style={styles.achievementIcon}>
                                <Text style={styles.achievementEmoji}>🎁</Text>
                            </View>
                            <View style={styles.achievementInfo}>
                                <Text style={styles.achievementTitle}>{achievement.title}</Text>
                                <Text style={styles.achievementSubtitle}>{achievement.subtitle}</Text>
                            </View>
                            <Text style={styles.chevronIcon}>›</Text>
                        </TouchableOpacity>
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
        fontSize: 16,
        fontWeight: '700',
        color: '#1a1a1a',
        flex: 1,
        textAlign: 'center',
        marginHorizontal: 10,
    },
    shareButton: {
        width: 40,
        height: 40,
        justifyContent: 'center',
        alignItems: 'center',
    },
    shareIcon: {
        fontSize: 20,
    },
    badgeCard: {
        backgroundColor: '#ffffff',
        marginHorizontal: 20,
        borderRadius: 20,
        padding: 24,
        alignItems: 'center',
        marginBottom: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.08,
        shadowRadius: 12,
        elevation: 4,
    },
    badgeIcon: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: '#fff5e6',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 16,
    },
    badgeEmoji: {
        fontSize: 40,
    },
    badgeTitle: {
        fontSize: 20,
        fontWeight: '800',
        color: '#1a1a1a',
        marginBottom: 8,
        textAlign: 'center',
    },
    badgeSubtitle: {
        fontSize: 14,
        color: '#666666',
        textAlign: 'center',
        marginBottom: 24,
    },
    progressSection: {
        width: '100%',
    },
    progressHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 8,
    },
    progressLabel: {
        fontSize: 11,
        fontWeight: '800',
        color: '#99490c',
        letterSpacing: 0.5,
    },
    progressPercentage: {
        fontSize: 14,
        fontWeight: '800',
        color: '#d97706',
    },
    progressBarContainer: {
        height: 8,
        backgroundColor: '#f4d4a8',
        borderRadius: 4,
        overflow: 'hidden',
        marginBottom: 8,
    },
    progressBarFill: {
        height: '100%',
        width: '100%',
        borderRadius: 4,
    },
    progressNote: {
        fontSize: 12,
        color: '#666666',
        textAlign: 'center',
    },
    ctaCard: {
        backgroundColor: '#fff8ed',
        marginHorizontal: 20,
        borderRadius: 20,
        padding: 24,
        alignItems: 'center',
        marginBottom: 24,
        borderWidth: 2,
        borderColor: '#f4d4a8',
    },
    trophyContainer: {
        width: 100,
        height: 100,
        marginBottom: 16,
    },
    trophyEmoji: {
        fontSize: 80,
    },
    ctaTitle: {
        fontSize: 18,
        fontWeight: '800',
        color: '#1a1a1a',
        marginBottom: 8,
        textAlign: 'center',
    },
    ctaSubtitle: {
        fontSize: 13,
        color: '#666666',
        textAlign: 'center',
        marginBottom: 20,
        lineHeight: 20,
    },
    registerButton: {
        width: '100%',
        borderRadius: 12,
        overflow: 'hidden',
    },
    registerGradient: {
        paddingVertical: 16,
        alignItems: 'center',
    },
    registerButtonText: {
        fontSize: 15,
        fontWeight: '800',
        color: '#ffffff',
    },
    section: {
        paddingHorizontal: 20,
        marginBottom: 16,
    },
    certificateCard: {
        backgroundColor: '#ffffff',
        borderRadius: 20,
        padding: 20,
        marginBottom: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.08,
        shadowRadius: 12,
        elevation: 4,
    },
    certificatePreview: {
        backgroundColor: '#1a5f5f',
        borderRadius: 12,
        padding: 16,
        marginBottom: 16,
        aspectRatio: 1.4,
    },
    certificateContent: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    certificateBorder: {
        borderWidth: 3,
        borderColor: '#d4af37',
        borderRadius: 8,
        padding: 16,
        width: '100%',
        height: '100%',
        justifyContent: 'space-between',
    },
    certificateHeader: {
        alignItems: 'center',
    },
    certificateLogo: {
        fontSize: 24,
        marginBottom: 4,
    },
    certificateLogoText: {
        fontSize: 10,
        fontWeight: '800',
        color: '#d4af37',
        letterSpacing: 2,
    },
    certificateBody: {
        alignItems: 'center',
    },
    certificateLabel: {
        fontSize: 9,
        color: '#ffffff',
        marginBottom: 8,
        opacity: 0.8,
    },
    certificateName: {
        fontSize: 16,
        fontWeight: '800',
        color: '#ffffff',
        marginBottom: 8,
    },
    certificateDescription: {
        fontSize: 8,
        color: '#ffffff',
        marginBottom: 4,
        opacity: 0.8,
    },
    certificateCourse: {
        fontSize: 11,
        fontWeight: '700',
        color: '#d4af37',
    },
    certificateInfo: {
        marginBottom: 16,
    },
    certificateType: {
        fontSize: 12,
        color: '#d97706',
        fontWeight: '700',
        marginBottom: 4,
    },
    certificateTitle: {
        fontSize: 16,
        fontWeight: '800',
        color: '#1a1a1a',
        marginBottom: 4,
    },
    certificateDate: {
        fontSize: 13,
        color: '#666666',
    },
    certificateActions: {
        flexDirection: 'row',
        gap: 12,
    },
    downloadButton: {
        flex: 1,
        borderRadius: 12,
        overflow: 'hidden',
    },
    downloadGradient: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 14,
        gap: 8,
    },
    downloadIcon: {
        fontSize: 16,
    },
    downloadText: {
        fontSize: 15,
        fontWeight: '800',
        color: '#ffffff',
    },
    shareButtonSmall: {
        width: 50,
        height: 50,
        borderRadius: 12,
        backgroundColor: '#fdf3da',
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#f4d4a8',
    },
    shareIconSmall: {
        fontSize: 20,
    },
    achievementCard: {
        backgroundColor: '#fff8ed',
        borderRadius: 16,
        padding: 16,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        borderWidth: 1,
        borderColor: '#f4d4a8',
    },
    achievementIcon: {
        width: 48,
        height: 48,
        borderRadius: 24,
        backgroundColor: '#ffffff',
        justifyContent: 'center',
        alignItems: 'center',
    },
    achievementEmoji: {
        fontSize: 24,
    },
    achievementInfo: {
        flex: 1,
    },
    achievementTitle: {
        fontSize: 15,
        fontWeight: '700',
        color: '#1a1a1a',
        marginBottom: 4,
    },
    achievementSubtitle: {
        fontSize: 13,
        color: '#666666',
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
