// API Configuration for Clanderyy Irrigation App
// This file contains all the API endpoints and configuration

// ===== NETWORK CONFIGURATION =====
// The Flask backend is configured to accept connections from any device on the network
// Make sure your device is connected to the same WiFi network as the backend server

// Backend server configuration
const API_CONFIG = {
  // Local development (same machine)
  LOCAL_HOST: 'http://127.0.0.1:5002',
  
  // Network access (for mobile devices and other computers on the same network)
  NETWORK_HOST: 'http://192.168.1.8:5002',
  
  // Production (when deployed to a server)
  PRODUCTION_HOST: 'https://your-production-domain.com',
  
  // Current environment
  ENVIRONMENT: __DEV__ ? 'development' : 'production'
};

// Determine which host to use based on environment and platform
const getBaseURL = () => {
  if (API_CONFIG.ENVIRONMENT === 'development') {
    // For development, use network host to allow mobile device access
    return API_CONFIG.NETWORK_HOST;
  } else {
    // For production, use production host
    return API_CONFIG.PRODUCTION_HOST;
  }
};

// Base API URL
export const BASE_URL = getBaseURL();

// ===== API ENDPOINTS (SAME AS WEB APP) =====
export const API_ENDPOINTS = {
  // Authentication endpoints
  AUTH: {
    LOGIN: `${BASE_URL}/api/login`,
    REGISTER: `${BASE_URL}/api/register`,
    REFRESH: `${BASE_URL}/api/refresh-token`,
  },

  // User management
  USER: {
    PROFILE: `${BASE_URL}/api/user/profile`,
    UPDATE: `${BASE_URL}/api/user/update`,
  },

  // UNIFIED ENDPOINTS (SAME AS WEB APP)
  UNIFIED: {
    SEVEN_DAY_FORECAST: `${BASE_URL}/api/7day-forecast`,  // SAME endpoint as web app
    LATEST_DATA: `${BASE_URL}/api/latest-data`,
    TEST: `${BASE_URL}/api/test`,
  },

  // Legacy endpoints (keeping for compatibility)
  IRRIGATION: {
    STATUS: `${BASE_URL}/api/irrigation/status`,
    START: `${BASE_URL}/api/irrigation/start`,
    STOP: `${BASE_URL}/api/irrigation/stop`,
    SCHEDULE: `${BASE_URL}/api/irrigation/schedule`,
    HISTORY: `${BASE_URL}/api/irrigation/history`,
  },

  // Weather and sensor data
  WEATHER: {
    CURRENT: `${BASE_URL}/api/weather/current`,
    FORECAST: `${BASE_URL}/api/weather/forecast`,
    HISTORY: `${BASE_URL}/api/weather/history`,
  },

  // Sensor data
  SENSORS: {
    SOIL_MOISTURE: `${BASE_URL}/api/sensors/soil-moisture`,
    TEMPERATURE: `${BASE_URL}/api/sensors/temperature`,
    HUMIDITY: `${BASE_URL}/api/sensors/humidity`,
    ALL: `${BASE_URL}/api/sensors/all`,
  },

  // Analytics and reports
  ANALYTICS: {
    WATER_USAGE: `${BASE_URL}/api/analytics/water-usage`,
    COST_ANALYSIS: `${BASE_URL}/api/analytics/costs`,
    EFFICIENCY: `${BASE_URL}/api/analytics/efficiency`,
    PREDICTIONS: `${BASE_URL}/api/analytics/predictions`,
  },

  // System management
  SYSTEM: {
    TEST: `${BASE_URL}/api/test`,
    HEALTH: `${BASE_URL}/api/health`,
    VERSION: `${BASE_URL}/api/version`,
  }
};

// ===== REQUEST CONFIGURATION =====
export const REQUEST_CONFIG = {
  // Default headers for all requests
  DEFAULT_HEADERS: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
  
  // Timeout for requests (in milliseconds)
  TIMEOUT: 10000, // 10 seconds
  
  // Retry configuration
  RETRY: {
    MAX_ATTEMPTS: 3,
    DELAY: 1000, // 1 second
  }
};

// ===== AUTHENTICATION CONFIGURATION =====
export const AUTH_CONFIG = {
  // Token storage key
  TOKEN_KEY: 'clanderyy_auth_token',
  
  // Token expiration (24 hours in milliseconds)
  TOKEN_EXPIRATION: 24 * 60 * 60 * 1000,
  
  // Auto-refresh token before expiration (1 hour before)
  REFRESH_BEFORE_EXPIRY: 60 * 60 * 1000,
};

// ===== VALIDATION RULES =====
export const VALIDATION = {
  EMAIL: {
    PATTERN: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    MESSAGE: 'Please enter a valid email address'
  },
  
  PASSWORD: {
    MIN_LENGTH: 8,
    PATTERN: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/,
    MESSAGE: 'Password must be at least 8 characters and include uppercase, lowercase, number, and special character'
  },
  
  USERNAME: {
    MIN_LENGTH: 3,
    MAX_LENGTH: 20,
    PATTERN: /^[a-zA-Z0-9_]+$/,
    MESSAGE: 'Username must be 3-20 characters and contain only letters, numbers, and underscores'
  }
};

// ===== ERROR CODES =====
export const ERROR_CODES = {
  // Network errors
  NETWORK_ERROR: 'NETWORK_ERROR',
  TIMEOUT: 'TIMEOUT',
  
  // Authentication errors
  INVALID_CREDENTIALS: 'INVALID_CREDENTIALS',
  TOKEN_EXPIRED: 'TOKEN_EXPIRED',
  UNAUTHORIZED: 'UNAUTHORIZED',
  
  // Validation errors
  INVALID_EMAIL: 'INVALID_EMAIL',
  WEAK_PASSWORD: 'WEAK_PASSWORD',
  USERNAME_EXISTS: 'USERNAME_EXISTS',
  EMAIL_EXISTS: 'EMAIL_EXISTS',
  
  // Server errors
  SERVER_ERROR: 'SERVER_ERROR',
  SERVICE_UNAVAILABLE: 'SERVICE_UNAVAILABLE'
};

// ===== UTILITY FUNCTIONS =====
export const getAuthHeaders = (token) => ({
  ...REQUEST_CONFIG.DEFAULT_HEADERS,
  'Authorization': `Bearer ${token}`
});

export const isNetworkError = (error) => {
  return error.code === 'NETWORK_REQUEST_FAILED' || 
         error.message?.includes('Network request failed');
};

export const getErrorMessage = (errorCode, defaultMessage = 'An error occurred') => {
  const errorMessages = {
    [ERROR_CODES.NETWORK_ERROR]: 'Network connection failed. Please check your internet connection.',
    [ERROR_CODES.TIMEOUT]: 'Request timed out. Please try again.',
    [ERROR_CODES.INVALID_CREDENTIALS]: 'Invalid username or password.',
    [ERROR_CODES.TOKEN_EXPIRED]: 'Your session has expired. Please log in again.',
    [ERROR_CODES.UNAUTHORIZED]: 'You are not authorized to perform this action.',
    [ERROR_CODES.SERVER_ERROR]: 'Server error. Please try again later.',
    [ERROR_CODES.SERVICE_UNAVAILABLE]: 'Service is temporarily unavailable.',
  };
  
  return errorMessages[errorCode] || defaultMessage;
};

// ===== DEVELOPMENT HELPERS =====
if (__DEV__) {
  console.log('🔧 Clanderyy API Configuration:');
  console.log('📡 Base URL:', BASE_URL);
  console.log('🌐 Environment:', API_CONFIG.ENVIRONMENT);
  console.log('📱 Platform: React Native/Expo');
}

export default {
  BASE_URL,
  API_ENDPOINTS,
  REQUEST_CONFIG,
  AUTH_CONFIG,
  VALIDATION,
  ERROR_CODES,
  getAuthHeaders,
  isNetworkError,
  getErrorMessage
};
