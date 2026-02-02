import React, { createContext, useState, useContext, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import api from '../services/api';

const AuthContext = createContext({});

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Check for stored session on app start
        loadStorageData();
    }, []);

    async function loadStorageData() {
        try {
            const authDataSerialized = await AsyncStorage.getItem('@AuthData');
            if (authDataSerialized) {
                const authData = JSON.parse(authDataSerialized);
                // Validate token by fetching profile
                try {
                    const response = await api.get('/api/app-user/me');
                    if (response.data.success) {
                        setUser({ ...authData, ...response.data.user });
                    } else {
                        await logout();
                    }
                } catch (error) {
                    console.error('Session validation failed', error);
                    await logout();
                }
            }
        } catch (error) {
            console.error('Failed to load auth data');
        } finally {
            setLoading(false);
        }
    }

    const login = async (email, password) => {
        try {
            const response = await api.post('/api/app-user/login', { email, password });

            if (response.data.success) {
                const authData = {
                    token: response.data.token,
                    ...response.data.user
                };
                await AsyncStorage.setItem('@AuthData', JSON.stringify(authData));
                setUser(authData);
                return { success: true };
            } else {
                return { success: false, message: response.data.message || 'Login failed' };
            }
        } catch (error) {
            console.error('Login error:', error);
            console.error('Error response:', error.response?.data);
            console.error('Error status:', error.response?.status);
            console.error('Error headers:', error.response?.headers);

            return {
                success: false,
                message: error.response?.data?.message || error.response?.data?.error || 'Network error. Please try again.'
            };
        }
    };

    const logout = async () => {
        try {
            await api.post('/api/app-user/logout');
        } catch (error) {
            console.warn('Logout API call failed', error);
        }
        await AsyncStorage.removeItem('@AuthData');
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ user, loading, login, logout, isAuthenticated: !!user }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
