// 🇹🇳 authService.ts - Authentication API Service for Clanderyy Irrigation System
// This service handles all authentication-related API calls to the Flask backend
// Features: Login, registration, logout, token management, network connectivity testing

import axios, { AxiosInstance } from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_URL } from '../config/apiConfig';

// ===== AXIOS INSTANCE CONFIGURATION =====
// Create an axios instance with default configuration for Flask backend
const api: AxiosInstance = axios.create({
  baseURL: API_URL,
  timeout: 10000, // Default timeout of 10 seconds
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json'
  }
});

// ===== REQUEST INTERCEPTOR =====
// Add a request interceptor for logging in development mode
api.interceptors.request.use(
  config => {
    if (__DEV__) {
      console.log(`🔄 API Request: ${config.method?.toUpperCase()} ${config.baseURL}${config.url}`);
      console.log(`🔄 Full URL: ${config.baseURL}${config.url}`);
      console.log(`🔄 Headers:`, config.headers);
    }
    return config;
  },
  error => {
    if (__DEV__) {
      console.error('❌ API Request Error:', error);
    }
    return Promise.reject(error);
  }
);

// ===== RESPONSE INTERCEPTOR =====
// Add a response interceptor for logging and enhanced error handling in development
api.interceptors.response.use(
  response => {
    if (__DEV__) {
      console.log(`✅ API Response: ${response.status} ${response.config.url}`);
    }
    return response;
  },
  error => {
    if (__DEV__) {
      console.error('❌ API Response Error Details:');
      console.error('❌ Error Code:', error.code);
      console.error('❌ Error Message:', error.message);
      console.error('❌ Request URL:', error.config?.url);
      console.error('❌ Base URL:', error.config?.baseURL);
      console.error('❌ Full URL:', `${error.config?.baseURL}${error.config?.url}`);

      if (error.response) {
        console.error('❌ Response Status:', error.response.status);
        console.error('❌ Response Data:', error.response.data);
      } else if (error.request) {
        console.error('❌ No Response Received');
        console.error('❌ Request Details:', error.request);
      } else {
        console.error('❌ Request Setup Error:', error.message);
      }

      // Network-specific error handling for Tunisian network conditions
      if (error.code === 'NETWORK_ERROR' || error.message.includes('Network Error')) {
        console.error('🌐 NETWORK ERROR DETECTED:');
        console.error('🌐 Current API URL:', API_URL);
        console.error('🌐 Check if the Flask server is running at:', API_URL);
        console.error('🌐 Check if your device is on the same network as the computer');
        console.error('🌐 Try accessing the API in browser:', `${API_URL}/api/test`);
        console.error('🌐 Expected Flask server IP: 192.168.1.8:5002 (from server logs)');
        console.error('🌐 If IP changed, update expo-irrigation-app/src/config/apiConfig.ts');
      }
    }
    return Promise.reject(error);
  }
);

// ===== TYPE DEFINITIONS =====
// Response interface for login API endpoint
export interface LoginResponse {
  message: string;
  user_id: string;
  username: string;
  token: string; // JWT token for authentication
}

// Response interface for registration API endpoint
export interface RegisterResponse {
  message: string;
  user_id: string;
  token: string; // JWT token for authentication
}

// User profile interface for user data
export interface UserProfile {
  id: string;
  username: string;
  email: string;
  created_at: string;
  last_login: string;
  role: string;
  verified: boolean;
}

// ===== NETWORK CONNECTIVITY FUNCTIONS =====
// Enhanced network connectivity test for Flask backend
export const testNetworkConnectivity = async (): Promise<{success: boolean, details: string}> => {
  try {
    console.log('🔍 Testing network connectivity...');
    console.log(`🔍 Target URL: ${API_URL}/api/test`);

    // Test with a simple GET request to Flask /api/test endpoint
    const response = await axios.get(`${API_URL}/api/test`, {
      timeout: 10000, // 10 second timeout for Tunisian network conditions
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'User-Agent': 'Clanderyy-Mobile-App/1.0 (Expo; React-Native)'
      }
    });

    console.log('✅ Network test successful:', response.status, response.statusText);
    console.log('✅ Response data:', response.data);

    return {
      success: true,
      details: `🇹🇳 Connected successfully to Clanderyy backend. Server status: ${response.data?.status || 'unknown'}`
    };
  } catch (error: any) {
    console.error('❌ Network test failed:', error);

    let details = 'Unknown network error';

    // Detailed error analysis for better debugging
    if (error.code === 'ECONNABORTED' || error.code === 'TIMEOUT') {
      details = `Connection timeout - Flask server may be slow or unreachable at ${API_URL}`;
    } else if (error.code === 'NETWORK_ERROR' || error.message.includes('Network Error')) {
      details = `Network error - check if device is connected to internet and same network as Flask server. Current API URL: ${API_URL}. Expected: http://192.168.1.8:5002`;
    } else if (error.code === 'ECONNREFUSED') {
      details = `Connection refused - Flask server may not be running on port 5002. Check if server is running at ${API_URL}`;
    } else if (error.response) {
      details = `Flask server responded with error: ${error.response.status} ${error.response.statusText}`;
    } else if (error.request) {
      details = `No response from Flask server - check server status and network connection. API URL: ${API_URL}`;
    } else {
      details = `Request setup error: ${error.message}`;
    }

    return {
      success: false,
      details: details
    };
  }
};

// Check if the Flask backend is available with optimized performance
export const checkBackendStatus = async (): Promise<boolean> => {
  try {
    console.log(`🔍 Checking Flask backend status at: ${API_URL}/api/test`);

    // Use the enhanced network test
    const testResult = await testNetworkConnectivity();

    if (testResult.success) {
      console.log('✅ Flask backend is available');
      return true;
    } else {
      console.warn('❌ Flask backend not available:', testResult.details);
      return false;
    }
  } catch (error: any) {
    console.error('❌ Backend status check failed:', error.message);
    return false;
  }
};

// ===== AUTHENTICATION FUNCTIONS =====
// Optimized login function with timeout handling for Flask backend
export const login = async (username: string, password: string): Promise<LoginResponse> => {
  try {
    // Create an abort controller for timeout handling
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000);

    try {
      console.log('🔄 Attempting login to Flask backend...');

      // Make the login request to Flask /api/login endpoint
      const response = await api.post('/api/login', { username, password }, {
        signal: controller.signal
      });

      clearTimeout(timeoutId);

      if (response.status === 200 && response.data.token) {
        console.log('✅ Login successful - JWT token received');
        // Note: Token storage is handled in AuthContext, not here
        return response.data;
      } else {
        throw new Error(response.data.message || 'Login failed');
      }
    } catch (axiosError) {
      clearTimeout(timeoutId);
      throw axiosError;
    }
  } catch (error: any) {
    if (axios.isCancel(error)) {
      throw new Error('🇹🇳 Login request timed out. Please check your connection and try again.');
    }

    // Handle different types of errors from Flask backend
    if (error.response) {
      if (error.response.status === 401) {
        throw new Error('Invalid username or password');
      } else if (error.response.status === 503) {
        throw new Error('🇹🇳 Clanderyy authentication service unavailable. Please try again later.');
      } else {
        throw new Error(error.response.data?.message || 'Login failed');
      }
    } else if (error.request) {
      throw new Error('🇹🇳 No response from Clanderyy server. Please check your internet connection.');
    } else {
      throw error;
    }
  }
};

// Optimized register function with timeout handling
export const register = async (username: string, email: string, password: string): Promise<RegisterResponse> => {
  try {
    // Create a controller for timeout
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000);

    try {
      // Make the registration request with the api instance
      const response = await api.post('/api/register', {
        username,
        email,
        password
      }, {
        signal: controller.signal
      });

      clearTimeout(timeoutId);

      if (response.status === 201) {
        console.log('✅ Registration successful');
        if (response.data.token) {
          console.log('✅ JWT token received from registration');
        }
        // Note: Token storage is handled in AuthContext, not here
        return response.data;
      } else {
        throw new Error(response.data.message || 'Registration failed');
      }
    } catch (axiosError) {
      clearTimeout(timeoutId);
      throw axiosError;
    }
  } catch (error: any) {
    if (axios.isCancel(error)) {
      throw new Error('Registration request timed out. Please try again.');
    }

    // Handle different types of errors
    if (error.response) {
      if (error.response.status === 409) {
        throw new Error('Username or email already exists');
      } else if (error.response.status === 503) {
        throw new Error('Registration service unavailable. Please try again later.');
      } else {
        throw new Error(error.response.data?.message || 'Registration failed');
      }
    } else if (error.request) {
      throw new Error('No response from server. Please check your internet connection.');
    } else {
      throw error;
    }
  }
};

// Optimized logout function with timeout handling
export const logout = async (): Promise<void> => {
  try {
    const headers = await getAuthHeaders();

    if (Object.keys(headers).length > 0) {
      // Create a controller for timeout
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000);

      try {
        // Make the request with the api instance
        await api.post('/api/logout', {}, {
          headers,
          signal: controller.signal,
          timeout: 5000 // Use a shorter timeout for logout
        });

        clearTimeout(timeoutId);
      } catch (axiosError) {
        clearTimeout(timeoutId);
        // We don't rethrow here because we still want to proceed with local logout
      }
    }

    // Note: We don't clear storage here anymore - that's handled in AuthContext
  } catch (error) {
    if (axios.isCancel(error)) {
      // Don't rethrow timeout errors for logout
      return;
    }

    // We don't rethrow here because we want the logout to succeed even if the API call fails
  }
};

// Helper function to create headers with authentication token
export const getAuthHeaders = async () => {
  const token = await AsyncStorage.getItem('userToken');

  if (!token) {
    console.log('No token found in AsyncStorage');
    return {};
  }

  console.log('Token found in AsyncStorage:', token);

  // Try different authentication header formats
  return {
    'Authorization': `Bearer ${token}`,
    'X-Access-Token': token,
    'token': token,  // Some APIs accept the token directly
    'Content-Type': 'application/json',
    'Accept': 'application/json'
  };
};

// Get user profile with optimized performance
export const getUserProfile = async (): Promise<UserProfile> => {
  try {
    const headers = await getAuthHeaders();

    if (!Object.keys(headers).includes('Authorization')) {
      throw new Error('No authentication token found');
    }

    // Create a controller for timeout
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 8000);

    try {
      // Make the request with the api instance
      const response = await api.get('/api/user', {
        headers,
        signal: controller.signal
      });

      clearTimeout(timeoutId);

      if (response.status === 200) {
        return response.data;
      } else {
        throw new Error('Failed to fetch user profile');
      }
    } catch (axiosError) {
      clearTimeout(timeoutId);
      throw axiosError;
    }
  } catch (error: any) {
    if (axios.isCancel(error)) {
      throw new Error('Request timed out. Please try again.');
    }

    if (error.response && error.response.status === 401) {
      // Token expired or invalid - we'll handle clearing storage in AuthContext
      throw new Error('Your session has expired. Please login again.');
    }

    throw error;
  }
};

