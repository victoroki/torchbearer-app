import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { StatusBar } from 'expo-status-bar';
import { View, ActivityIndicator } from 'react-native';

// Context
import { AuthProvider, useAuth } from './src/context/AuthContext';
import { NetworkProvider } from './src/context/NetworkContext';
import { fileCacheManager } from './src/services/fileCacheManager';

// Screens
import LoginScreen from './src/screens/LoginScreen';
import DashboardScreen from './src/screens/DashboardScreen';
import ModuleScreen from './src/screens/ModuleScreen';
import MaterialViewerScreen from './src/screens/MaterialViewerScreen';
import MyCoursesScreen from './src/screens/MyCoursesScreen';
import RewardsScreen from './src/screens/RewardsScreen';
import ProfileScreen from './src/screens/ProfileScreen';

// Icons
import HomeIcon from './src/components/icons/HomeIcon';
import CoursesIcon from './src/components/icons/CoursesIcon';
import RewardsIcon from './src/components/icons/RewardsIcon';
import ProfileIcon from './src/components/icons/ProfileIcon';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

function MainTabs() {
    return (
        <Tab.Navigator
            screenOptions={{
                headerShown: false,
                tabBarStyle: {
                    backgroundColor: '#fdf3da',
                    borderTopWidth: 0,
                    elevation: 0,
                    height: 65,
                    paddingBottom: 10,
                    paddingTop: 10,
                },
                tabBarActiveTintColor: '#d97706',
                tabBarInactiveTintColor: '#99490c',
                tabBarLabelStyle: {
                    fontSize: 10,
                    fontWeight: '600',
                },
            }}
        >
            <Tab.Screen
                name="Home"
                component={DashboardScreen}
                options={{
                    tabBarIcon: ({ color, focused }) => (
                        <HomeIcon color={color} focused={focused} />
                    ),
                }}
            />
            <Tab.Screen
                name="My Courses"
                component={MyCoursesScreen}
                options={{
                    tabBarIcon: ({ color, focused }) => (
                        <CoursesIcon color={color} focused={focused} />
                    ),
                }}
            />
            <Tab.Screen
                name="Rewards"
                component={RewardsScreen}
                options={{
                    tabBarIcon: ({ color, focused }) => (
                        <RewardsIcon color={color} focused={focused} />
                    ),
                }}
            />
            <Tab.Screen
                name="Profile"
                component={ProfileScreen}
                options={{
                    tabBarIcon: ({ color, focused }) => (
                        <ProfileIcon color={color} focused={focused} />
                    ),
                }}
            />
        </Tab.Navigator>
    );
}

function Navigation() {
    const { isAuthenticated, loading } = useAuth();

    if (loading) {
        return (
            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#fdf3da' }}>
                <ActivityIndicator size="large" color="#d97706" />
            </View>
        );
    }

    return (
        <Stack.Navigator screenOptions={{ headerShown: false }}>
            {!isAuthenticated ? (
                <Stack.Screen name="Login" component={LoginScreen} />
            ) : (
                <>
                    <Stack.Screen name="MainTabs" component={MainTabs} />
                    <Stack.Screen name="Module" component={ModuleScreen} />
                    <Stack.Screen name="MaterialViewer" component={MaterialViewerScreen} />
                </>
            )}
        </Stack.Navigator>
    );
}

export default function App() {
    React.useEffect(() => {
        fileCacheManager.init();
    }, []);

    return (
        <AuthProvider>
            <NetworkProvider>
                <StatusBar style="dark" />
                <NavigationContainer>
                    <Navigation />
                </NavigationContainer>
            </NetworkProvider>
        </AuthProvider>
    );
}
