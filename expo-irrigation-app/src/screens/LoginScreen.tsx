// 🇹🇳 LoginScreen.tsx - User Authentication for Clanderyy Irrigation System
// This screen handles user login with JWT token authentication and backend status checking
// Features: Username/password validation, password visibility toggle, Smallders branding, error handling

import React, { useState, useEffect } from 'react';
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
  ActivityIndicator,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { checkBackendStatus } from '../api/authService';
import { useAuth } from '../context/AuthContext';

type LoginScreenProps = {
  navigation: any;
};

const LoginScreen: React.FC<LoginScreenProps> = ({ navigation }) => {
  // ===== STATE MANAGEMENT =====
  const [username, setUsername] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [passwordVisible, setPasswordVisible] = useState<boolean>(false);
  const [usernameError, setUsernameError] = useState<string>('');
  const [passwordError, setPasswordError] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);

  // ===== FORM VALIDATION =====
  const validateForm = (): boolean => {
    let isValid = true;

    // Reset previous errors
    setUsernameError('');
    setPasswordError('');

    // Validate username (required field)
    if (!username.trim()) {
      setUsernameError('Username is required');
      isValid = false;
    }

    // Validate password (required, minimum 6 characters)
    if (!password) {
      setPasswordError('Password is required');
      isValid = false;
    } else if (password.length < 6) {
      setPasswordError('Password must be at least 6 characters');
      isValid = false;
    }

    return isValid;
  };

  // ===== AUTHENTICATION CONTEXT =====
  const { login, isLoading: authLoading } = useAuth();

  // ===== BACKEND STATUS CHECK =====
  // Check if Flask backend is available on component mount
  useEffect(() => {
    const checkBackend = async () => {
      try {
        console.log('🔄 Checking backend status...');
        const isAvailable = await checkBackendStatus();
        if (!isAvailable) {
          Alert.alert(
            '🇹🇳 Service Unavailable',
            'The Clanderyy authentication service is currently unavailable. Please try again later.'
          );
        } else {
          console.log('✅ Backend is available');
        }
      } catch (error) {
        console.error('❌ Error checking backend status:', error);
      }
    };

    checkBackend();
  }, []);

  // ===== LOGIN HANDLER =====
  const handleLogin = async () => {
    if (validateForm()) {
      setIsLoading(true);

      try {
        console.log('🔄 Attempting login with username:', username);

        // Use the login function from AuthContext (handles JWT token storage)
        await login(username, password);

        console.log('✅ Login successful - JWT token stored');

        // No need to navigate manually - RootNavigator automatically handles
        // navigation based on authentication state change
      } catch (error: any) {
        setIsLoading(false);

        // Show user-friendly error message
        Alert.alert(
          '🇹🇳 Login Failed',
          error.message || 'An unexpected error occurred. Please check your credentials and try again.'
        );

        console.error('❌ Login error:', error);
      }
    }
  };

  // ===== PASSWORD VISIBILITY TOGGLE =====
  const togglePasswordVisibility = () => {
    setPasswordVisible(!passwordVisible);
  };

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.container}
      >
        <StatusBar style="dark" />



        <SafeAreaView style={styles.safeArea}>
          <View style={styles.logoContainer}>
            <View style={styles.logoWrapper}>

             <Image
                source={require('../../assets/images/smallders-logo.jpg')}
                style={styles.logo}
                resizeMode="contain"
              />
              <Text style={styles.logoText}>SMALLDERS</Text>
            </View>
          </View>

          <View style={styles.contentContainer}>
            {/* Welcome text */}
            <View style={styles.welcomeTextContainer}>
              <Text style={styles.welcomeText}>Welcome Back</Text>
              <Text style={styles.subText}>Log in to your account</Text>
            </View>

            {/* Form inputs */}
            <View style={styles.formContainer}>
              <Text style={styles.inputLabel}>User Name</Text>
              <View style={[styles.inputContainer, usernameError ? styles.inputError : null]}>
                <TextInput
                  style={styles.input}
                  placeholder="Type username"
                  placeholderTextColor="#999"
                  value={username}
                  onChangeText={(text) => {
                    setUsername(text);
                    if (usernameError) setUsernameError('');
                  }}
                  autoCapitalize="none"
                />
              </View>
              {usernameError ? (
                <Text style={styles.errorText}>{usernameError}</Text>
              ) : null}

              <Text style={styles.inputLabel}>Password</Text>
              <View style={[styles.inputContainer, passwordError ? styles.inputError : null]}>
                <TextInput
                  style={styles.input}
                  placeholder="••••••••••"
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
                    name={passwordVisible ? 'eye-outline' : 'eye-off-outline'}
                    size={24}
                    color="#888"
                  />
                </TouchableOpacity>
              </View>
              {passwordError ? (
                <Text style={styles.errorText}>{passwordError}</Text>
              ) : null}

              <TouchableOpacity style={styles.forgotPassword}>
                <Text style={styles.forgotPasswordText}>Forget Password?</Text>
              </TouchableOpacity>

              {/* Login button - moved closer to inputs */}
              <TouchableOpacity
                style={[styles.loginButton, (isLoading || authLoading) ? styles.loginButtonDisabled : null]}
                onPress={handleLogin}
                disabled={isLoading || authLoading}
              >
                <Text style={styles.loginButtonText}>
                  {isLoading || authLoading ? 'Logging in...' : 'Log In'}
                </Text>
                {authLoading && (
                  <ActivityIndicator
                    size="small"
                    color="#FFFFFF"
                    style={{ marginLeft: 10 }}
                  />
                )}
              </TouchableOpacity>

              {/* Sign up text - moved closer to login button */}
              <View style={styles.signupContainer}>
                <Text style={styles.signupText}>Don't have an account? </Text>
                <TouchableOpacity onPress={() => navigation.navigate('SignUp')}>
                  <Text style={styles.signupLink}>SignUp</Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Empty spacer to maintain layout balance */}
            <View style={styles.spacer} />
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
  logoContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 40,
    marginBottom: 20,
  },
  logoWrapper: {
    alignItems: 'center',
  },
  logo: {
    width: 80,
    height: 80,
    marginBottom: 10,
  },
  logoText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#009245',
    textTransform: 'uppercase',
  },
  contentContainer: {
    flex: 1,
    paddingHorizontal: 30,
    justifyContent: 'flex-start',
  },
  welcomeTextContainer: {
    marginBottom: 40,
    alignItems: 'center',
  },
  welcomeText: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#000000',
    marginBottom: 8,
  },
  subText: {
    fontSize: 16,
    color: '#666666',
  },
  formContainer: {
    flex: 1,
  },
  inputLabel: {
    fontSize: 14,
    color: '#666666',
    marginBottom: 8,
  },
  inputContainer: {
    flexDirection: 'row',
    backgroundColor: '#F5F5F5',
    borderRadius: 8,
    marginBottom: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  input: {
    flex: 1,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    color: '#333333',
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
  eyeIcon: {
    paddingHorizontal: 16,
  },
  forgotPassword: {
    alignSelf: 'flex-end',
    marginTop: 8,
    marginBottom: 20,
  },
  forgotPasswordText: {
    color: '#009245',
    fontSize: 14,
  },
  loginButton: {
    backgroundColor: '#009245',
    borderRadius: 8,
    paddingVertical: 16,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
    marginTop: 10,
  },
  loginButtonDisabled: {
    backgroundColor: '#4CAF50',
    opacity: 0.7,
  },
  loginButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  signupContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: 20,
  },
  signupText: {
    color: '#666666',
    fontSize: 14,
  },
  signupLink: {
    color: '#009245',
    fontSize: 14,
    fontWeight: '600',
  },
  spacer: {
    flex: 1,
    minHeight: 20,
  },
});

export default LoginScreen;
