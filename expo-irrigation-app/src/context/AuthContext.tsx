import React, { createContext, useState, useContext, ReactNode, useCallback, useRef } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { login as apiLogin, logout as apiLogout, getUserProfile, checkBackendStatus } from '../api/authService';
import { API_URL } from '../config/apiConfig';

// Cache expiration time in milliseconds (5 minutes)
const CACHE_EXPIRATION = 5 * 60 * 1000;

// API request timeout in milliseconds (10 seconds)
const API_TIMEOUT = 10000;

// Define the shape of our context
interface AuthContextType {
  isAuthenticated: boolean;
  user: any | null;
  token: string | null;
  isLoading: boolean;
  login: (username: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  checkAuthState: () => Promise<boolean>;
}

// Create the context with a default value
const AuthContext = createContext<AuthContextType>({
  isAuthenticated: false,
  user: null,
  token: null,
  isLoading: true,
  login: async () => {},
  logout: async () => {},
  checkAuthState: async () => false,
});

// Provider component that wraps the app and makes auth object available to any child component
export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [user, setUser] = useState<any | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Cache for user profile data
  const userProfileCache = useRef<{
    data: any | null;
    timestamp: number;
  }>({
    data: null,
    timestamp: 0
  });

  // Cache for backend status
  const backendStatusCache = useRef<{
    isAvailable: boolean;
    timestamp: number;
  }>({
    isAvailable: false,
    timestamp: 0
  });

  // Check if cache is valid
  const isCacheValid = useCallback((timestamp: number): boolean => {
    return Date.now() - timestamp < CACHE_EXPIRATION;
  }, []);

  // Optimized function to get multiple items from AsyncStorage at once
  const getStorageItems = useCallback(async (): Promise<{
    token: string | null;
    userId: string | null;
    username: string | null;
  }> => {
    try {
      const values = await AsyncStorage.multiGet(['userToken', 'userId', 'username']);
      return {
        token: values[0][1],
        userId: values[1][1],
        username: values[2][1]
      };
    } catch (error) {
      console.error('Error reading from AsyncStorage:', error);
      return { token: null, userId: null, username: null };
    }
  }, []);

  // Optimized function to set multiple items in AsyncStorage at once
  const setStorageItems = useCallback(async (
    token: string,
    userId: string,
    username: string
  ): Promise<void> => {
    try {
      await AsyncStorage.multiSet([
        ['userToken', token],
        ['userId', userId],
        ['username', username]
      ]);
    } catch (error) {
      console.error('Error writing to AsyncStorage:', error);
    }
  }, []);

  // Optimized function to clear all auth data from AsyncStorage
  const clearStorageItems = useCallback(async (): Promise<void> => {
    try {
      await AsyncStorage.multiRemove(['userToken', 'userId', 'username']);
    } catch (error) {
      console.error('Error clearing AsyncStorage:', error);
    }
  }, []);


  // Optimized logout function with timeout handling
  const logout = useCallback(async (): Promise<void> => {
    try {
      setIsLoading(true);

      // Try to call the logout API with timeout
      if (token) {
        try {
          await Promise.race([
            apiLogout(),
            new Promise<void>((resolve) => {
              setTimeout(() => {
                console.warn('Logout API request timed out');
                resolve();
              }, API_TIMEOUT / 2);
            })
          ]);
        } catch (error) {
          console.error('Logout API error:', error);
          // Continue with local logout even if API call fails
        }
      }

      // Clear AsyncStorage (more efficient)
      await clearStorageItems();

      // Clear cache
      userProfileCache.current = {
        data: null,
        timestamp: 0
      };

      backendStatusCache.current = {
        isAvailable: false,
        timestamp: 0
      };

      // Update state
      setToken(null);
      setUser(null);
      setIsAuthenticated(false);

      console.log('Logout successful');
    } catch (error) {
      console.error('Logout error:', error);

      // Even if there's an error, still try to clear storage
      try {
        await clearStorageItems();
      } catch (storageError) {
        console.error('Failed to clear storage during logout:', storageError);
      }

      // Even if the API call fails, we still want to clear local state
      setToken(null);
      setUser(null);
      setIsAuthenticated(false);
    } finally {
      setIsLoading(false);
    }
  }, [token, clearStorageItems]);

  // Add a function to check if the token is valid with timeout
  const isTokenValid = useCallback(async (tokenToCheck?: string): Promise<boolean> => {
    try {
      // Use provided token or get from storage
      const token = tokenToCheck || (await getStorageItems()).token;
      if (!token) {
        return false;
      }

      // Create a controller for timeout
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), API_TIMEOUT);

      try {
        // Try to access a protected endpoint with timeout
        const response = await axios.get(`${API_URL}/api/auth-test`, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          signal: controller.signal
        });

        clearTimeout(timeoutId);
        return response.status === 200;
      } catch (axiosError) {
        clearTimeout(timeoutId);
        throw axiosError;
      }
    } catch (error) {
      if (axios.isCancel(error)) {
        console.warn('Token validation request timed out');
      } else {
        console.error('Token validation error:', error);
      }
      return false;
    }
  }, [getStorageItems]);

  // Optimized function to check if the user is authenticated
  const checkAuthState = useCallback(async (): Promise<boolean> => {
    try {
      setIsLoading(true);
      console.log('Checking authentication state...');

      // Get all storage items at once (more efficient)
      const { token: storedToken, userId, username } = await getStorageItems();

      if (!storedToken || !userId) {
        console.log('No stored token or user ID found');
        setIsAuthenticated(false);
        setUser(null);
        setToken(null);
        setIsLoading(false);
        return false;
      }

      console.log('Found stored token and user ID');

      // Set the token and basic user info in state immediately
      setToken(storedToken);
      setUser({ id: userId, username: username || 'User' });

      // Check if we have a cached user profile that's still valid
      if (userProfileCache.current.data && isCacheValid(userProfileCache.current.timestamp)) {
        console.log('Using cached user profile');
        setUser(userProfileCache.current.data);
      }

      // Check if we have a cached backend status that's still valid
      let isBackendAvailable = false;
      if (isCacheValid(backendStatusCache.current.timestamp)) {
        console.log('Using cached backend status');
        isBackendAvailable = backendStatusCache.current.isAvailable;
      } else {
        // Check backend status with timeout
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), API_TIMEOUT / 2); // Use shorter timeout for status check

        try {
          isBackendAvailable = await Promise.race([
            checkBackendStatus(),
            new Promise<boolean>(resolve => {
              setTimeout(() => {
                console.warn('Backend status check timed out');
                resolve(false);
              }, API_TIMEOUT / 2);
            })
          ]);

          clearTimeout(timeoutId);

          // Update backend status cache
          backendStatusCache.current = {
            isAvailable: isBackendAvailable,
            timestamp: Date.now()
          };
        } catch (error) {
          clearTimeout(timeoutId);
          console.error('Error checking backend status:', error);
          isBackendAvailable = false;
        }
      }

      // If backend is available, perform additional checks in parallel
      if (isBackendAvailable) {
        // Use Promise.all to run token validation and profile fetch in parallel
        const [isValid, userProfile] = await Promise.all([
          // Validate token with timeout
          Promise.race([
            isTokenValid(storedToken),
            new Promise<boolean>(resolve => {
              setTimeout(() => {
                console.warn('Token validation timed out');
                resolve(true); // Assume token is valid if validation times out
              }, API_TIMEOUT);
            })
          ]).catch(() => true), // Assume token is valid if validation fails

          // Get user profile with timeout
          Promise.race([
            getUserProfile().catch(() => null),
            new Promise(resolve => {
              setTimeout(() => {
                console.warn('User profile fetch timed out');
                resolve(null);
              }, API_TIMEOUT);
            })
          ])
        ]);

        // Handle token validation result
        if (!isValid) {
          console.warn('Stored token is invalid, logging out');
          await logout();
          setIsLoading(false);
          return false;
        }

        // Update user profile if available
        if (userProfile) {
          console.log('Updated user profile from API');
          setUser(userProfile);

          // Cache the user profile
          userProfileCache.current = {
            data: userProfile,
            timestamp: Date.now()
          };
        }
      } else {
        console.warn('Backend is not available, using cached authentication');
      }

      // Set authenticated state
      setIsAuthenticated(true);
      setIsLoading(false);
      return true;
    } catch (error) {
      console.error('Error checking auth state:', error);
      setIsAuthenticated(false);
      setUser(null);
      setToken(null);
      setIsLoading(false);
      return false;
    }
  }, [getStorageItems, isCacheValid, isTokenValid]);

  // Enhanced login function with cross-platform session support
  const login = useCallback(async (username: string, password: string): Promise<void> => {
    try {
      setIsLoading(true);
      console.log(`🇹🇳 Attempting mobile login with: ${username}`);

      // Check backend status with timeout
      const isBackendAvailable = await Promise.race([
        checkBackendStatus(),
        new Promise<boolean>(resolve => {
          setTimeout(() => {
            console.warn('Backend status check timed out during login');
            resolve(false);
          }, API_TIMEOUT / 2);
        })
      ]);

      if (!isBackendAvailable) {
        console.warn('Backend not available, but allowing login attempt');
      }

      // Use the authService login function with timeout
      let response: any;
      try {
        console.log('🔄 Calling authService login function...');

        // Use the authService login function with timeout
        response = await Promise.race([
          apiLogin(username, password),
          new Promise<any>((_, reject) => {
            setTimeout(() => reject(new Error('Login request timed out')), API_TIMEOUT);
          })
        ]);

        console.log('✅ AuthService login successful:', response);

        // Check if we have the required fields for successful login
        if (!response.token || !response.user) {
          throw new Error(response.message || 'Invalid login response from server');
        }

        console.log('🇹🇳 Mobile login successful:', response.user.username, 'on platform:', response.session?.platform || 'mobile');
      } catch (error) {
        console.error('🇹🇳 Mobile login API error:', error);
        throw error;
      }

      // Store enhanced user data with session info
      const storageData: [string, string][] = [
        ['userToken', response.token],
        ['userId', response.user.id],
        ['username', response.user.username],
        ['userProfile', JSON.stringify(response.user)],
        ['loginPlatform', 'mobile'],
        ['loginTime', new Date().toISOString()]
      ];

      // Add session info if available
      if (response.session) {
        storageData.push(['sessionInfo', JSON.stringify(response.session)]);
      }

      await AsyncStorage.multiSet(storageData);

      // Update state with comprehensive user data
      setToken(response.token);
      setUser({
        ...response.user,
        session: response.session || { platform: 'mobile', id: 'mobile-session' },
        platform: 'mobile'
      });

      // Update backend status cache
      backendStatusCache.current = {
        isAvailable: true,
        timestamp: Date.now()
      };

      // Cache the enhanced user profile
      userProfileCache.current = {
        data: response.user,
        timestamp: Date.now()
      };

      // Set authenticated immediately
      setIsAuthenticated(true);
      console.log('🇹🇳 Mobile authentication successful - user logged in with session:', response.session.id);

    } catch (error) {
      console.error('🇹🇳 Mobile login error in AuthContext:', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  }, [checkBackendStatus]);



  // The value that will be available to consumer components
  const value = {
    isAuthenticated,
    user,
    token,
    isLoading,
    login,
    logout,
    checkAuthState,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

// Custom hook to use the auth context
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
