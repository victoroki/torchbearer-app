import React, { useState } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    Alert,
    Dimensions,
    Image,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Circle } from 'react-native-svg';
import ShieldIcon from '../components/icons/ShieldIcon';
import EyeIcon from '../components/icons/EyeIcon';
import { useAuth } from '../context/AuthContext';

const { width, height } = Dimensions.get('window');

// Background dots component to match login.png
const DottedBackground = () => {
    const dots = [];
    const spacing = 30;
    for (let x = 0; x < width; x += spacing) {
        for (let y = 0; y < height; y += spacing) {
            dots.push(<Circle key={`${x}-${y}`} cx={x} cy={y} r="1" fill="#99490c" opacity="0.1" />);
        }
    }
    return (
        <View style={StyleSheet.absoluteFill}>
            <Svg height="100%" width="100%">
                {dots}
            </Svg>
        </View>
    );
};

export default function LoginScreen() {
    const { login } = useAuth();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);

    const handleLogin = async () => {
        if (!email || !password) {
            Alert.alert('Error', 'Please enter both email and password');
            return;
        }

        setLoading(true);
        try {
            const result = await login(email, password);
            if (!result.success) {
                Alert.alert('Login Failed', result.message);
            }
        } catch (error) {
            Alert.alert('Login Failed', 'An unexpected error occurred. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <KeyboardAvoidingView
            style={styles.container}
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
            <DottedBackground />

            <ScrollView
                contentContainerStyle={styles.scrollContent}
                keyboardShouldPersistTaps="handled"
            >
                <View style={styles.header}>
                    <TouchableOpacity style={styles.backButton}>
                        <Text style={styles.backIcon}>‹</Text>
                    </TouchableOpacity>
                </View>

                <View style={styles.content}>
                    <View style={styles.logoContainer}>
                        <View style={styles.logoWrapper}>
                            <Image
                                source={require('../../assets/torchbearer-white-bg.png')}
                                style={styles.logoImage}
                                resizeMode="cover"
                            />
                        </View>
                    </View>

                    <Text style={styles.title}>Welcome back to{'\n'}Excellence</Text>
                    <Text style={styles.subtitle}>Access your exclusive learning materials</Text>

                    <View style={styles.form}>
                        <View style={styles.inputGroup}>
                            <Text style={styles.label}>Email Address</Text>
                            <TextInput
                                style={styles.input}
                                placeholder="name@example.com"
                                placeholderTextColor="#99490c60"
                                value={email}
                                onChangeText={setEmail}
                                keyboardType="email-address"
                                autoCapitalize="none"
                            />
                        </View>

                        <View style={styles.inputGroup}>
                            <Text style={styles.label}>Password</Text>
                            <View style={styles.passwordContainer}>
                                <TextInput
                                    style={styles.passwordInput}
                                    placeholder="••••••••"
                                    placeholderTextColor="#99490c60"
                                    value={password}
                                    onChangeText={setPassword}
                                    secureTextEntry={!showPassword}
                                />
                                <TouchableOpacity
                                    style={styles.eyeIcon}
                                    onPress={() => setShowPassword(!showPassword)}
                                >
                                    <EyeIcon color={showPassword ? '#d97706' : '#99490c80'} />
                                </TouchableOpacity>
                            </View>
                        </View>

                        <TouchableOpacity style={styles.forgotPassword}>
                            <Text style={styles.forgotPasswordText}>Forgot Password?</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={[styles.loginButton, loading && styles.loginButtonDisabled]}
                            onPress={handleLogin}
                            disabled={loading}
                        >
                            <LinearGradient
                                colors={['#e4630a', '#d97706']}
                                start={{ x: 0, y: 0 }}
                                end={{ x: 1, y: 0 }}
                                style={styles.loginGradient}
                            >
                                <Text style={styles.loginButtonText}>
                                    {loading ? 'Processing...' : 'Login'}
                                </Text>
                            </LinearGradient>
                        </TouchableOpacity>

                        <View style={styles.encryptionBadge}>
                            <Text style={styles.lockSmallIcon}>🔒</Text>
                            <Text style={styles.encryptionText}>END-TO-END ENCRYPTED</Text>
                        </View>
                    </View>
                </View>
            </ScrollView>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fcfaf2',
    },
    scrollContent: {
        flexGrow: 1,
    },
    header: {
        paddingTop: 50,
        paddingHorizontal: 20,
    },
    backButton: {
        width: 40,
        height: 40,
        justifyContent: 'center',
    },
    backIcon: {
        fontSize: 40,
        color: '#99490c',
        fontWeight: '200',
        marginTop: -10,
    },
    content: {
        flex: 1,
        paddingHorizontal: 24,
        paddingTop: 40,
    },
    logoContainer: {
        alignItems: 'center',
        marginBottom: 20,
    },
    logoWrapper: {
        width: 250,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'transparent',
    },
    logoImage: {
        width: 250,
        height: 250,
    },
    title: {
        fontSize: 28,
        fontWeight: '700',
        color: '#99490c',
        textAlign: 'center',
        marginBottom: 8,
        lineHeight: 38,
    },
    subtitle: {
        fontSize: 14,
        color: '#99490c',
        textAlign: 'center',
        marginBottom: 48,
        opacity: 0.6,
    },
    form: {
        width: '100%',
    },
    inputGroup: {
        marginBottom: 24,
    },
    label: {
        fontSize: 14,
        fontWeight: '700',
        color: '#99490c',
        marginBottom: 10,
    },
    input: {
        backgroundColor: '#fffdf9',
        borderRadius: 12,
        paddingHorizontal: 16,
        paddingVertical: 14,
        fontSize: 16,
        color: '#99490c',
        borderWidth: 1,
        borderColor: '#f0e0c0',
    },
    passwordContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#fffdf9',
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#f0e0c0',
    },
    passwordInput: {
        flex: 1,
        paddingHorizontal: 16,
        paddingVertical: 14,
        fontSize: 16,
        color: '#99490c',
    },
    eyeIcon: {
        paddingHorizontal: 16,
    },
    forgotPassword: {
        alignSelf: 'flex-end',
        marginBottom: 32,
    },
    forgotPasswordText: {
        fontSize: 14,
        color: '#99490c',
        fontWeight: '600',
        opacity: 0.9,
    },
    loginButton: {
        borderRadius: 14,
        overflow: 'hidden',
        marginBottom: 32,
    },
    loginButtonDisabled: {
        opacity: 0.7,
    },
    loginGradient: {
        paddingVertical: 18,
        alignItems: 'center',
    },
    loginButtonText: {
        fontSize: 16,
        fontWeight: '700',
        color: '#ffffff',
        letterSpacing: 0.5,
    },
    encryptionBadge: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 6,
        marginBottom: 40,
    },
    lockSmallIcon: {
        fontSize: 12,
        color: '#99490c',
        opacity: 0.4,
    },
    encryptionText: {
        fontSize: 11,
        color: '#99490c',
        opacity: 0.4,
        fontWeight: '700',
        letterSpacing: 1,
    },
});
