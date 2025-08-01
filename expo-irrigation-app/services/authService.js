// Authentication Service for Clanderyy Irrigation App
// This service handles all authentication-related operations

import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_ENDPOINTS, AUTH_CONFIG, REQUEST_CONFIG, getAuthHeaders, ERROR_CODES } from '../config/api';

class AuthService {
  constructor() {
    this.token = null;
    this.user = null;
    this.isInitialized = false;
  }

  // ===== INITIALIZATION =====
  async initialize() {
    try {
      const token = await AsyncStorage.getItem(AUTH_CONFIG.TOKEN_KEY);
      const userData = await AsyncStorage.getItem('clanderyy_user_data');
      
      if (token && userData) {
        this.token = token;
        this.user = JSON.parse(userData);
        
        // Check if token is still valid
        if (this.isTokenExpired()) {
          await this.logout();
        }
      }
      
      this.isInitialized = true;
      return this.isAuthenticated();
    } catch (error) {
      console.error('Auth initialization error:', error);
      this.isInitialized = true;
      return false;
    }
  }

  // ===== AUTHENTICATION METHODS =====
  async login(username, password) {
    try {
      const response = await fetch(API_ENDPOINTS.AUTH.LOGIN, {
        method: 'POST',
        headers: REQUEST_CONFIG.DEFAULT_HEADERS,
        body: JSON.stringify({ username, password }),
        timeout: REQUEST_CONFIG.TIMEOUT,
      });

      const data = await response.json();

      if (response.ok && data.success) {
        // Store authentication data
        this.token = data.token;
        this.user = data.user;
        
        await AsyncStorage.setItem(AUTH_CONFIG.TOKEN_KEY, data.token);
        await AsyncStorage.setItem('clanderyy_user_data', JSON.stringify(data.user));
        await AsyncStorage.setItem('clanderyy_login_time', new Date().toISOString());

        console.log('✅ Login successful:', data.user.username);
        return {
          success: true,
          user: data.user,
          token: data.token,
          message: data.message
        };
      } else {
        console.warn('❌ Login failed:', data.message);
        return {
          success: false,
          message: data.message || 'Login failed',
          errorCode: data.error_code || ERROR_CODES.INVALID_CREDENTIALS
        };
      }
    } catch (error) {
      console.error('Login error:', error);
      return {
        success: false,
        message: 'Network error. Please check your connection.',
        errorCode: ERROR_CODES.NETWORK_ERROR
      };
    }
  }

  async register(email, username, password) {
    try {
      const response = await fetch(API_ENDPOINTS.AUTH.REGISTER, {
        method: 'POST',
        headers: REQUEST_CONFIG.DEFAULT_HEADERS,
        body: JSON.stringify({ email, username, password }),
        timeout: REQUEST_CONFIG.TIMEOUT,
      });

      const data = await response.json();

      if (response.ok && data.success) {
        // Store authentication data
        this.token = data.token;
        this.user = data.user;
        
        await AsyncStorage.setItem(AUTH_CONFIG.TOKEN_KEY, data.token);
        await AsyncStorage.setItem('clanderyy_user_data', JSON.stringify(data.user));
        await AsyncStorage.setItem('clanderyy_login_time', new Date().toISOString());

        console.log('✅ Registration successful:', data.user.username);
        return {
          success: true,
          user: data.user,
          token: data.token,
          message: data.message
        };
      } else {
        console.warn('❌ Registration failed:', data.message);
        return {
          success: false,
          message: data.message || 'Registration failed',
          errorCode: data.error_code || ERROR_CODES.SERVER_ERROR,
          missingFields: data.missing_fields,
          requirements: data.requirements
        };
      }
    } catch (error) {
      console.error('Registration error:', error);
      return {
        success: false,
        message: 'Network error. Please check your connection.',
        errorCode: ERROR_CODES.NETWORK_ERROR
      };
    }
  }

  async logout() {
    try {
      // Clear local storage
      await AsyncStorage.multiRemove([
        AUTH_CONFIG.TOKEN_KEY,
        'clanderyy_user_data',
        'clanderyy_login_time'
      ]);
      
      // Clear instance variables
      this.token = null;
      this.user = null;
      
      console.log('✅ Logout successful');
      return { success: true };
    } catch (error) {
      console.error('Logout error:', error);
      return { success: false, message: 'Logout failed' };
    }
  }

  // ===== TOKEN MANAGEMENT =====
  isAuthenticated() {
    return !!(this.token && this.user && !this.isTokenExpired());
  }

  isTokenExpired() {
    if (!this.token) return true;
    
    try {
      // Decode JWT token to check expiration
      const payload = JSON.parse(atob(this.token.split('.')[1]));
      const currentTime = Math.floor(Date.now() / 1000);
      return payload.exp < currentTime;
    } catch (error) {
      console.error('Token validation error:', error);
      return true;
    }
  }

  getToken() {
    return this.isAuthenticated() ? this.token : null;
  }

  getUser() {
    return this.isAuthenticated() ? this.user : null;
  }

  getAuthHeaders() {
    const token = this.getToken();
    return token ? getAuthHeaders(token) : REQUEST_CONFIG.DEFAULT_HEADERS;
  }

  // ===== API REQUEST HELPER =====
  async authenticatedRequest(url, options = {}) {
    if (!this.isAuthenticated()) {
      throw new Error('User not authenticated');
    }

    const headers = {
      ...this.getAuthHeaders(),
      ...options.headers
    };

    try {
      const response = await fetch(url, {
        ...options,
        headers,
        timeout: REQUEST_CONFIG.TIMEOUT,
      });

      if (response.status === 401) {
        // Token expired or invalid
        await this.logout();
        throw new Error('Authentication expired');
      }

      return response;
    } catch (error) {
      if (error.message === 'Authentication expired') {
        throw error;
      }
      throw new Error('Network request failed');
    }
  }

  // ===== VALIDATION HELPERS =====
  validateEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  validatePassword(password) {
    if (password.length < 8) return false;
    
    const hasUppercase = /[A-Z]/.test(password);
    const hasLowercase = /[a-z]/.test(password);
    const hasNumber = /\d/.test(password);
    const hasSpecialChar = /[@$!%*?&]/.test(password);
    
    return hasUppercase && hasLowercase && hasNumber && hasSpecialChar;
  }

  validateUsername(username) {
    if (username.length < 3 || username.length > 20) return false;
    const usernameRegex = /^[a-zA-Z0-9_]+$/;
    return usernameRegex.test(username);
  }

  // ===== USER PROFILE METHODS =====
  async updateProfile(profileData) {
    try {
      const response = await this.authenticatedRequest(API_ENDPOINTS.USER.UPDATE, {
        method: 'PUT',
        body: JSON.stringify(profileData),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        this.user = { ...this.user, ...data.user };
        await AsyncStorage.setItem('clanderyy_user_data', JSON.stringify(this.user));
        return { success: true, user: this.user };
      } else {
        return { success: false, message: data.message || 'Update failed' };
      }
    } catch (error) {
      console.error('Profile update error:', error);
      return { success: false, message: 'Network error' };
    }
  }

  // ===== SESSION INFO =====
  async getSessionInfo() {
    try {
      const loginTime = await AsyncStorage.getItem('clanderyy_login_time');
      return {
        user: this.user,
        loginTime: loginTime ? new Date(loginTime) : null,
        isAuthenticated: this.isAuthenticated(),
        tokenExpired: this.isTokenExpired()
      };
    } catch (error) {
      console.error('Session info error:', error);
      return null;
    }
  }
}

// Create and export singleton instance
const authService = new AuthService();
export default authService;

// Export class for testing
export { AuthService };
