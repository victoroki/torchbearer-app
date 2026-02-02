import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

export default function ProgressCard({ completed, total, percentage }) {
    return (
        <View style={styles.container}>
            <View style={styles.card}>
                <View style={styles.header}>
                    <Text style={styles.title}>Overall Curriculum Progress</Text>
                    <Text style={styles.percentage}>{percentage}%</Text>
                </View>

                <View style={styles.progressBarContainer}>
                    <LinearGradient
                        colors={['#e4630a', '#d97706']}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 0 }}
                        style={[styles.progressBar, { width: `${percentage}%` }]}
                    />
                </View>

                <View style={styles.footer}>
                    <View style={styles.iconContainer}>
                        <Text style={styles.icon}>📚</Text>
                    </View>
                    <Text style={styles.completedText}>
                        {completed} of {total} modules completed
                    </Text>
                </View>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        paddingHorizontal: 20,
        marginTop: 8,
    },
    card: {
        backgroundColor: '#ffffff',
        borderRadius: 16,
        padding: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 2,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 16,
    },
    title: {
        fontSize: 16,
        fontWeight: '700',
        color: '#99490c',
        flex: 1,
    },
    percentage: {
        fontSize: 20,
        fontWeight: '700',
        color: '#d97706',
    },
    progressBarContainer: {
        height: 8,
        backgroundColor: '#f4d4a8',
        borderRadius: 4,
        overflow: 'hidden',
        marginBottom: 16,
    },
    progressBar: {
        height: '100%',
        borderRadius: 4,
    },
    footer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    iconContainer: {
        width: 24,
        height: 24,
        justifyContent: 'center',
        alignItems: 'center',
    },
    icon: {
        fontSize: 16,
    },
    completedText: {
        fontSize: 14,
        color: '#99490c',
        fontWeight: '500',
    },
});
