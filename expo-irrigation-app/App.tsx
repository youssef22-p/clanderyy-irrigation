import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { Provider as PaperProvider } from 'react-native-paper';
import { theme } from './src/theme';
import RootNavigator from './src/navigation/RootNavigator';
import { StatusBar } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { LogBox } from 'react-native';
import { RootStackParamList } from './src/navigation/RootNavigator';
import { AuthProvider } from './src/context/AuthContext';

// Optional: Ignore specific warnings (use judiciously)
LogBox.ignoreLogs([
  'Non-serializable values were found in the navigation state',
]);

// Export the RootStackParamList for use in other components
export type { RootStackParamList };

// Optimize screen memory usage


// Create a client for React Query with custom configuration
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5 minutes
      gcTime: 1000 * 60 * 30, // 30 minutes
      retry: 2, // Will retry failed queries 2 times before displaying an error
    },
  },
});

export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <QueryClientProvider client={queryClient}>
        <PaperProvider theme={theme}>
          <StatusBar
            backgroundColor={theme.colors.primaryDark}
            barStyle="light-content"
          />
          <AuthProvider>
            <NavigationContainer
              theme={{
                dark: false,
                colors: {
                  background: theme.colors.background,
                  card: theme.colors.surface,
                  text: theme.colors.text,
                  border: theme.colors.divider,
                  primary: theme.colors.primary,
                  notification: theme.colors.accent,
                },
              }}
            >
              <RootNavigator />
            </NavigationContainer>
          </AuthProvider>
        </PaperProvider>
      </QueryClientProvider>
    </GestureHandlerRootView>
  );
}











