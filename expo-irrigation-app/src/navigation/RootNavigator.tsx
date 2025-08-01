import React, { useEffect, useState } from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { ActivityIndicator, View } from 'react-native';
import WelcomeScreen from '../screens/WelcomeScreen';
import LoginScreen from '../screens/LoginScreen';
import SignUpScreen from '../screens/SignUpScreen';
import AppNavigator from './AppNavigator';
import { useAuth } from '../context/AuthContext';
import { theme } from '../theme';

// Define the root stack param list
export type RootStackParamList = {
  Welcome: undefined;
  Main: undefined;
  Login: undefined;
  SignUp: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

const RootNavigator = () => {
  const { isAuthenticated, isLoading, checkAuthState } = useAuth();
  const [initialRoute, setInitialRoute] = useState<keyof RootStackParamList | null>(null);

  // Check authentication state on component mount
  useEffect(() => {
    const checkAuth = async () => {
      const isAuth = await checkAuthState();
      setInitialRoute(isAuth ? 'Main' : 'Welcome');
    };

    checkAuth();
  }, []);

  // Show loading screen while checking authentication
  if (isLoading || initialRoute === null) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: theme.colors.background }}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
      </View>
    );
  }

  return (
    <Stack.Navigator initialRouteName={initialRoute} screenOptions={{ headerShown: false }}>
      {isAuthenticated ? (
        // Authenticated routes
        <Stack.Screen name="Main" component={AppNavigator} />
      ) : (
        // Unauthenticated routes
        <>
          <Stack.Screen name="Welcome" component={WelcomeScreen} />
          <Stack.Screen name="Login" component={LoginScreen} />
          <Stack.Screen name="SignUp" component={SignUpScreen} />
        </>
      )}
    </Stack.Navigator>
  );
};

export default RootNavigator;
