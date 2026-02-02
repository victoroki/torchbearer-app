import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';

const { width, height } = Dimensions.get('window');

export default function Watermark({ email }) {
    const [timestamp, setTimestamp] = useState('');

    useEffect(() => {
        // Update timestamp every minute
        const updateTimestamp = () => {
            const now = new Date();
            const formatted = now.toLocaleString('en-US', {
                month: 'short',
                day: '2-digit',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
            });
            setTimestamp(formatted);
        };

        updateTimestamp();
        const interval = setInterval(updateTimestamp, 60000);

        return () => clearInterval(interval);
    }, []);

    const watermarkText = `${email} • ${timestamp}`;

    return (
        <View style={styles.container} pointerEvents="none">
            {/* Diagonal watermarks */}
            {[...Array(6)].map((_, rowIndex) => (
                <View key={rowIndex} style={styles.row}>
                    {[...Array(3)].map((_, colIndex) => (
                        <Text
                            key={`${rowIndex}-${colIndex}`}
                            style={[
                                styles.watermarkText,
                                {
                                    transform: [{ rotate: '-45deg' }],
                                },
                            ]}
                        >
                            {watermarkText}
                        </Text>
                    ))}
                </View>
            ))}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        justifyContent: 'space-evenly',
        alignItems: 'center',
        zIndex: 1,
    },
    row: {
        flexDirection: 'row',
        justifyContent: 'space-evenly',
        width: '100%',
        paddingHorizontal: 20,
    },
    watermarkText: {
        fontSize: 11,
        color: '#d97706',
        opacity: 0.08,
        fontWeight: '600',
        letterSpacing: 0.5,
    },
});
