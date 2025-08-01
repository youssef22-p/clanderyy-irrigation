// 🇹🇳 SettingsScreen.tsx - Settings and Configuration for Clanderyy Irrigation System
// This screen allows users to configure irrigation settings, notifications, and system parameters
// Features: Auto-irrigation toggle, moisture thresholds, API configuration, logout functionality

import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, Alert } from 'react-native';
import { Card, Text, Switch, Button, TextInput, Divider } from 'react-native-paper';
import { theme } from '../theme';
import { useAuth } from '../context/AuthContext';

export default function SettingsScreen() {
  // ===== STATE MANAGEMENT =====
  const { logout, isLoading: authLoading } = useAuth();

  // Irrigation settings
  const [autoIrrigation, setAutoIrrigation] = useState(true);
  const [moistureThreshold, setMoistureThreshold] = useState('30');

  // Notification settings
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);

  // System settings
  const [apiEndpoint, setApiEndpoint] = useState('http://192.168.1.8:5002'); // Updated to match Flask backend
  const [refreshInterval, setRefreshInterval] = useState('60');

  const handleSaveSettings = () => {
    // Here you would typically save these settings to AsyncStorage or similar
    Alert.alert(
      "Settings Saved",
      "Your settings have been updated successfully.",
      [{ text: "OK" }]
    );
  };

  const handleResetSettings = () => {
    Alert.alert(
      "Reset Settings",
      "Are you sure you want to reset all settings to default values?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Reset",
          onPress: () => {
            setAutoIrrigation(true);
            setNotificationsEnabled(true);
            setMoistureThreshold('30');
            setApiEndpoint('http://192.168.1.100:5000');
            setRefreshInterval('60');
            Alert.alert("Settings Reset", "All settings have been reset to default values.");
          },
          style: "destructive"
        }
      ]
    );
  };

  const handleLogout = () => {
    Alert.alert(
      "Logout",
      "Are you sure you want to log out?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Logout",
          onPress: async () => {
            try {
              await logout();
              // No need to navigate - the RootNavigator will handle this automatically
              // based on the authentication state
            } catch (error) {
              console.error('Logout error:', error);
              Alert.alert(
                "Logout Failed",
                "There was a problem logging out. Please try again."
              );
            }
          }
        }
      ]
    );
  };

  return (
    <ScrollView style={styles.container}>
      <Card style={styles.card}>
        <Card.Content>
          <Text style={styles.title}>🌱 Irrigation Settings</Text>
          <View style={styles.settingRow}>
            <Text style={styles.label}>Automatic Irrigation</Text>
            <Switch
              value={autoIrrigation}
              onValueChange={setAutoIrrigation}
              color={theme.colors.primary}
            />
          </View>
          <Divider style={styles.divider} />
          <View style={styles.settingRow}>
            <Text style={styles.label}>Moisture Threshold (%)</Text>
            <TextInput
              style={styles.input}
              value={moistureThreshold}
              onChangeText={setMoistureThreshold}
              keyboardType="numeric"
              mode="outlined"
              dense
            />
          </View>
          <Text style={styles.helperText}>
            🇹🇳 System will trigger irrigation when soil moisture falls below this threshold
          </Text>
        </Card.Content>
      </Card>

      <Card style={styles.card}>
        <Card.Content>
          <Text style={styles.title}>🔔 Notification Settings</Text>
          <View style={styles.settingRow}>
            <Text style={styles.label}>Enable Notifications</Text>
            <Switch
              value={notificationsEnabled}
              onValueChange={setNotificationsEnabled}
              color={theme.colors.primary}
            />
          </View>
        </Card.Content>
      </Card>

      <Card style={styles.card}>
        <Card.Content>
          <Text style={styles.title}>⚙️ System Settings</Text>
          <View style={styles.settingRow}>
            <Text style={styles.label}>API Endpoint</Text>
            <TextInput
              style={styles.input}
              value={apiEndpoint}
              onChangeText={setApiEndpoint}
              mode="outlined"
              dense
            />
          </View>
          <Divider style={styles.divider} />
          <View style={styles.settingRow}>
            <Text style={styles.label}>Refresh Interval (seconds)</Text>
            <TextInput
              style={styles.input}
              value={refreshInterval}
              onChangeText={setRefreshInterval}
              keyboardType="numeric"
              mode="outlined"
              dense
            />
          </View>
        </Card.Content>
      </Card>

      <View style={styles.buttonContainer}>
        <Button
          mode="contained"
          onPress={handleSaveSettings}
          style={styles.button}
        >
          Save Settings
        </Button>
        <Button
          mode="outlined"
          onPress={handleResetSettings}
          style={styles.button}
        >
          Reset to Defaults
        </Button>
        <Button
          mode="outlined"
          onPress={handleLogout}
          style={[styles.button, styles.logoutButton]}
          icon="logout"
          loading={authLoading}
          disabled={authLoading}
        >
          Logout
        </Button>
      </View>

    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
    padding: 16,
  },
  card: {
    marginBottom: 16,
    elevation: 4,
    borderRadius: 8,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: theme.colors.primary,
    marginBottom: 12,
  },
  label: {
    fontSize: 16,
    color: theme.colors.onSurface,
    flex: 1,
  },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  input: {
    width: 120,
    height: 40,
    backgroundColor: theme.colors.surface,
  },
  divider: {
    marginVertical: 8,
  },
  helperText: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
    marginLeft: 4,
  },
  buttonContainer: {
    marginVertical: 16,
  },
  button: {
    marginBottom: 12,
  },
  logoutButton: {
    marginTop: 20,
    borderColor: '#F44336',
    borderWidth: 1,
  }
});