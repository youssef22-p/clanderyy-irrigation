// 🇹🇳 SignUpScreen.tsx - User Registration for Clanderyy Irrigation System
// This screen handles new user registration with comprehensive validation and automatic login
// Features: Email/username/password validation, password strength requirements, terms acceptance, Smallders branding

import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  Image,
  KeyboardAvoidingView,
  Platform,
  TouchableWithoutFeedback,
  Keyboard,
  SafeAreaView,
  Alert,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { register } from '../api/authService';

type SignUpScreenProps = {
  navigation: any;
};

const SignUpScreen: React.FC<SignUpScreenProps> = ({ navigation }) => {
  // ===== AUTHENTICATION CONTEXT =====
  const { login } = useAuth();

  // ===== FORM STATE MANAGEMENT =====
  const [email, setEmail] = useState<string>('');
  const [username, setUsername] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [confirmPassword, setConfirmPassword] = useState<string>('');

  // ===== UI STATE MANAGEMENT =====
  const [passwordVisible, setPasswordVisible] = useState<boolean>(false);
  const [confirmPasswordVisible, setConfirmPasswordVisible] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [termsAccepted, setTermsAccepted] = useState<boolean>(false);

  // ===== ERROR STATE MANAGEMENT =====
  const [emailError, setEmailError] = useState<string>('');
  const [usernameError, setUsernameError] = useState<string>('');
  const [passwordError, setPasswordError] = useState<string>('');
  const [confirmPasswordError, setConfirmPasswordError] = useState<string>('');

  // ===== COMPREHENSIVE FORM VALIDATION =====
  const validateForm = (): boolean => {
    let isValid = true;

    // Reset all previous errors
    setEmailError('');
    setUsernameError('');
    setPasswordError('');
    setConfirmPasswordError('');

    // Email validation with regex pattern
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email.trim()) {
      setEmailError('Email is required');
      isValid = false;
    } else if (!emailRegex.test(email)) {
      setEmailError('Please enter a valid email address');
      isValid = false;
    }

    // Username validation (minimum 3 characters)
    if (!username.trim()) {
      setUsernameError('Username is required');
      isValid = false;
    } else if (username.length < 3) {
      setUsernameError('Username must be at least 3 characters');
      isValid = false;
    }

    // Password validation (must match Flask backend requirements)
    if (!password) {
      setPasswordError('Password is required');
      isValid = false;
    } else if (password.length < 8) {
      setPasswordError('Password must be at least 8 characters');
      isValid = false;
    } else if (!/[A-Z]/.test(password)) {
      setPasswordError('Password must include at least one uppercase letter');
      isValid = false;
    } else if (!/[a-z]/.test(password)) {
      setPasswordError('Password must include at least one lowercase letter');
      isValid = false;
    } else if (!/[0-9]/.test(password)) {
      setPasswordError('Password must include at least one number');
      isValid = false;
    } else if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
      setPasswordError('Password must include at least one special character');
      isValid = false;
    }

    // Confirm password validation
    if (!confirmPassword) {
      setConfirmPasswordError('Please confirm your password');
      isValid = false;
    } else if (confirmPassword !== password) {
      setConfirmPasswordError('Passwords do not match');
      isValid = false;
    }

    // Terms and conditions validation
    if (!termsAccepted) {
      Alert.alert('🇹🇳 Terms & Conditions', 'Please accept the terms and conditions to continue using Clanderyy');
      isValid = false;
    }

    return isValid;
  };

  // ===== REGISTRATION HANDLER =====
  const handleSignUp = async () => {
    if (validateForm()) {
      setIsLoading(true);

      try {
        console.log('🔄 Attempting registration for:', email, username);

        // Step 1: Register the user with Flask backend
        const response = await register(username, email, password);
        console.log('✅ Registration successful:', response);

        // Step 2: Automatically log in the user after successful registration
        await login(username, password);
        console.log('✅ Auto-login successful - JWT token stored');

        Alert.alert('🇹🇳 Success', 'Welcome to Clanderyy! Your account has been created successfully.');
      } catch (error: any) {
        console.error('❌ Registration error:', error);
        Alert.alert(
          '🇹🇳 Registration Failed',
          error.message || 'Failed to create account. Please check your information and try again.'
        );
      } finally {
        setIsLoading(false);
      }
    }
  };

  // ===== UI TOGGLE FUNCTIONS =====
  const togglePasswordVisibility = () => {
    setPasswordVisible(!passwordVisible);
  };

  const toggleConfirmPasswordVisibility = () => {
    setConfirmPasswordVisible(!confirmPasswordVisible);
  };

  const toggleTermsAccepted = () => {
    setTermsAccepted(!termsAccepted);
  };

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.container}
      >
        <StatusBar style="dark" />

        <SafeAreaView style={styles.safeArea}>
          {/* Logo */}
          <View style={styles.logoContainer}>
            <Image
              source={require('../../assets/images/smallders-logo.jpg')}
              style={styles.logo}
              resizeMode="contain"
            />
            <Text style={styles.logoText}>SMALLDERS</Text>
          </View>

          <View style={styles.contentContainer}>
            {/* Form inputs */}
            <View style={styles.formContainer}>
              <Text style={styles.inputLabel}>E-mail</Text>
              <TextInput
                style={[styles.input, emailError ? styles.inputError : null]}
                placeholder="Enter E-mail"
                placeholderTextColor="#999"
                keyboardType="email-address"
                autoCapitalize="none"
                value={email}
                onChangeText={(text) => {
                  setEmail(text);
                  if (emailError) setEmailError('');
                }}
              />
              {emailError ? (
                <Text style={styles.errorText}>{emailError}</Text>
              ) : null}

              <Text style={styles.inputLabel}>Username</Text>
              <TextInput
                style={[styles.input, usernameError ? styles.inputError : null]}
                placeholder="Enter Username"
                placeholderTextColor="#999"
                autoCapitalize="none"
                value={username}
                onChangeText={(text) => {
                  setUsername(text);
                  if (usernameError) setUsernameError('');
                }}
              />
              {usernameError ? (
                <Text style={styles.errorText}>{usernameError}</Text>
              ) : null}

              <Text style={styles.inputLabel}>Password</Text>
              <View style={[styles.passwordContainer, passwordError ? styles.inputError : null]}>
                <TextInput
                  style={styles.passwordInput}
                  placeholder="Enter Password"
                  placeholderTextColor="#999"
                  secureTextEntry={!passwordVisible}
                  value={password}
                  onChangeText={(text) => {
                    setPassword(text);
                    if (passwordError) setPasswordError('');
                  }}
                />
                <TouchableOpacity onPress={togglePasswordVisibility} style={styles.eyeIcon}>
                  <Ionicons
                    name={passwordVisible ? 'eye-off-outline' : 'eye-outline'}
                    size={24}
                    color="#009245"
                  />
                </TouchableOpacity>
              </View>
              {passwordError ? (
                <Text style={styles.errorText}>{passwordError}</Text>
              ) : null}

              <Text style={styles.inputLabel}>Confirm Password</Text>
              <View style={[styles.passwordContainer, confirmPasswordError ? styles.inputError : null]}>
                <TextInput
                  style={styles.passwordInput}
                  placeholder="Enter password"
                  placeholderTextColor="#999"
                  secureTextEntry={!confirmPasswordVisible}
                  value={confirmPassword}
                  onChangeText={(text) => {
                    setConfirmPassword(text);
                    if (confirmPasswordError) setConfirmPasswordError('');
                  }}
                />
                <TouchableOpacity onPress={toggleConfirmPasswordVisibility} style={styles.eyeIcon}>
                  <Ionicons
                    name={confirmPasswordVisible ? 'eye-off-outline' : 'eye-outline'}
                    size={24}
                    color="#009245"
                  />
                </TouchableOpacity>
              </View>
              {confirmPasswordError ? (
                <Text style={styles.errorText}>{confirmPasswordError}</Text>
              ) : null}

              {/* Terms and Conditions */}
              <View style={styles.termsContainer}>
                <TouchableOpacity
                  style={styles.checkbox}
                  onPress={toggleTermsAccepted}
                >
                  {termsAccepted && <View style={styles.checkboxInner} />}
                </TouchableOpacity>
                <Text style={styles.termsText}>
                  by signing up you agree to our{' '}
                  <Text style={styles.termsLink} onPress={() => Alert.alert('Terms', 'Terms and conditions')}>
                    terms & conditions
                  </Text>
                  {' '}of use and{' '}
                  <Text style={styles.termsLink} onPress={() => Alert.alert('Privacy', 'Privacy policy')}>
                    privacy policy
                  </Text>
                  .
                </Text>
              </View>
            </View>

            <View style={styles.bottomContainer}>
              {/* Sign Up button */}
              <TouchableOpacity
                style={[styles.signUpButton, isLoading ? styles.signUpButtonDisabled : null]}
                onPress={handleSignUp}
                disabled={isLoading}
              >
                <Text style={styles.signUpButtonText}>
                  {isLoading ? 'SIGNING UP...' : 'SIGN UP'}
                </Text>
              </TouchableOpacity>

              {/* Login text */}
              <View style={styles.loginContainer}>
                <Text style={styles.loginText}>Already have an account? </Text>
                <TouchableOpacity onPress={() => navigation.navigate('Login')}>
                  <Text style={styles.loginLink}>Login</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </SafeAreaView>
      </KeyboardAvoidingView>
    </TouchableWithoutFeedback>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  safeArea: {
    flex: 1,
    justifyContent: 'space-between',
  },
  contentContainer: {
    flex: 1,
    paddingHorizontal: 30,
    justifyContent: 'space-between',
  },
  logoContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 40,
    marginBottom: 20,
  },
  logo: {
    width: 40,
    height: 40,
    marginBottom: 5,
  },
  logoText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#009245',
    letterSpacing: 1,
  },
  formContainer: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 14,
    color: '#333333',
    marginBottom: 8,
    fontWeight: '500',
  },
  input: {
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  inputError: {
    borderColor: '#F44336',
  },
  errorText: {
    color: '#F44336',
    fontSize: 12,
    marginBottom: 8,
    marginTop: -8,
  },
  passwordContainer: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    marginBottom: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  passwordInput: {
    flex: 1,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
  },
  eyeIcon: {
    paddingHorizontal: 16,
  },
  termsContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 24,
    marginTop: 8,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderWidth: 1,
    borderColor: '#CCCCCC',
    marginRight: 10,
    marginTop: 2,
  },
  checkboxInner: {
    width: 12,
    height: 12,
    backgroundColor: '#009245',
    margin: 3,
  },
  termsText: {
    flex: 1,
    fontSize: 12,
    color: '#666666',
    lineHeight: 18,
  },
  termsLink: {
    color: '#009245',
    textDecorationLine: 'underline',
  },
  bottomContainer: {
    marginTop: 'auto',
    marginBottom: 30,
  },
  signUpButton: {
    backgroundColor: '#009245',
    borderRadius: 8,
    paddingVertical: 16,
    alignItems: 'center',
    marginBottom: 24,
  },
  signUpButtonDisabled: {
    backgroundColor: '#4CAF50',
    opacity: 0.7,
  },
  signUpButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  loginContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
  },
  loginText: {
    color: '#666666',
    fontSize: 14,
  },
  loginLink: {
    color: '#009245',
    fontSize: 14,
    fontWeight: '600',
  },
});

export default SignUpScreen;
