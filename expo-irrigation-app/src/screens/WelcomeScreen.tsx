// 🇹🇳 WelcomeScreen.tsx - Welcome Screen for Clanderyy Irrigation System
// This is the first screen users see with Smallders branding and navigation to login
// Features: Background image, overlay styling, "Get Started" button, Smallders branding

import React from 'react';
import { StyleSheet, Text, View, TouchableOpacity, StatusBar, ImageBackground } from 'react-native';
import { MaterialCommunityIcons as Icon } from '@expo/vector-icons';

type WelcomeScreenProps = {
  navigation: any;
};

const WelcomeScreen: React.FC<WelcomeScreenProps> = ({ navigation }) => {
  return (
    <ImageBackground
      source={require('../../assets/images/background.jpg')}
      style={styles.backgroundImage}
    >
      <View style={styles.overlay}>
        <StatusBar translucent backgroundColor="transparent" barStyle="light-content" />

        {/* Main content with Smallders branding */}
        <View style={styles.content}>
          <Text style={styles.title}>SMALLDERS</Text>
          <Text style={styles.subtitle}>🇹🇳 Empowering Tunisian Small Holders</Text>
        </View>

        {/* Footer with Get Started button */}
        <View style={styles.footer}>
          <TouchableOpacity
            style={styles.button}
            onPress={() => navigation.navigate('Login')}
          >
            <Text style={styles.buttonText}>Get Started</Text>
            <Icon name="arrow-right" size={20} color="white" />
          </TouchableOpacity>
        </View>
      </View>
    </ImageBackground>
  );
};

const styles = StyleSheet.create({
  backgroundImage: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.4)', // Adds a dark overlay for better text visibility
    justifyContent: 'space-between',
    paddingTop: 100,
    paddingBottom: 50,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  title: {
    fontSize: 36,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 10,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 18,
    color: 'rgba(255, 255, 255, 0.8)',
    marginBottom: 40,
    textAlign: 'center',
  },
  footer: {
    padding: 20,
  },
  button: {
    backgroundColor: 'rgba(128, 128, 128, 0.7)', // Gray with transparency
    paddingVertical: 15,
    paddingHorizontal: 30,
    borderRadius: 30,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 6,
  },
  buttonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: '600',
    marginRight: 10,
  },
});

export default WelcomeScreen;
