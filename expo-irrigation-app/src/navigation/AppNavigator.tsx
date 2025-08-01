// AppNavigator.tsx
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { createDrawerNavigator, DrawerContentScrollView, DrawerItemList } from '@react-navigation/drawer';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { theme } from '../theme';
import DashboardScreen from '../screens/DashboardScreen';
import CostsScreen from '../screens/CostsScreen';
import SettingsScreen from '../screens/SettingsScreen';
import DetailsScreen from '../screens/DetailsScreen';

const Drawer = createDrawerNavigator();
const Stack = createNativeStackNavigator();

// Professional Drawer Content Component
const ProfessionalDrawerContent = (props: any) => {
  return (
    <DrawerContentScrollView {...props} style={drawerStyles.container}>
      {/* Professional Header */}
      <View style={drawerStyles.header}>
        <View style={drawerStyles.headerGradient}>
          <View style={drawerStyles.logoSection}>
            <View style={drawerStyles.logoCircle}>
              <MaterialCommunityIcons name="leaf" size={28} color="#fff" />
            </View>
            <View style={drawerStyles.brandInfo}>
              <Text style={drawerStyles.brandName}>SMALLDERS</Text>
              <Text style={drawerStyles.brandTagline}>Smart Irrigation</Text>
            </View>
          </View>
          <View style={drawerStyles.locationBadge}>
            <Text style={drawerStyles.locationText}>🇹🇳 Tunisia</Text>
          </View>
        </View>
      </View>

      {/* Navigation Items */}
      <View style={drawerStyles.navigationSection}>
        <DrawerItemList {...props} />
      </View>

      {/* Professional Footer */}
      <View style={drawerStyles.footer}>
        <View style={drawerStyles.footerDivider} />
        <View style={drawerStyles.footerContent}>
          <View style={drawerStyles.versionInfo}>
            <MaterialCommunityIcons name="information-outline" size={16} color="#64748b" />
            <Text style={drawerStyles.versionText}>Version 1.0.0</Text>
          </View>
          <View style={drawerStyles.madeInInfo}>
            <MaterialCommunityIcons name="heart" size={16} color="#ef4444" />
            <Text style={drawerStyles.madeInText}>Made in Tunisia</Text>
          </View>
        </View>
      </View>
    </DrawerContentScrollView>
  );
};

// Dashboard stack with details screen
const DashboardStack = () => (
  <Stack.Navigator>
    <Stack.Screen
      name="DashboardMain"
      component={DashboardScreen}
      options={{ headerShown: false }}
    />
    <Stack.Screen
      name="Details"
      component={DetailsScreen}
      options={({ route }) => ({
        title: (route.params as { sensorType: string })?.sensorType === 'moisture' ? 'Soil Moisture' :
              (route.params as { sensorType: string })?.sensorType === 'temperature' ? 'Air Temperature' : 'Soil Temperature',
        headerStyle: {
          backgroundColor: theme.colors.surface,
          elevation: 0,
          shadowOpacity: 0,
        },
        headerTintColor: theme.colors.primary,
      })}
    />
  </Stack.Navigator>
);

const AppNavigator = () => {
  return (
    <Drawer.Navigator
      drawerContent={(props) => <ProfessionalDrawerContent {...props} />}
      screenOptions={{
        headerStyle: {
          backgroundColor: theme.colors.primary,
          elevation: 0,
          shadowOpacity: 0,
        },
        headerTintColor: '#fff',
        headerTitleStyle: {
          fontWeight: 'bold',
        },
        drawerActiveBackgroundColor: 'rgba(0, 146, 69, 0.1)',
        drawerActiveTintColor: theme.colors.primary,
        drawerInactiveTintColor: '#64748b',
        drawerLabelStyle: {
          marginLeft: -20,
          fontSize: 16,
          fontWeight: '600',
        },
        drawerItemStyle: {
          borderRadius: 12,
          marginHorizontal: 12,
          marginVertical: 4,
        },
      }}
    >
      <Drawer.Screen
        name="Dashboard"
        component={DashboardStack}
        options={{
          drawerIcon: ({ color }) => (
            <MaterialCommunityIcons name="view-dashboard" size={24} color={color} />
          ),
        }}
      />
      <Drawer.Screen
        name="Costs & CO₂"
        component={CostsScreen}
        options={{
          drawerIcon: ({ color }) => (
            <MaterialCommunityIcons name="cash-multiple" size={24} color={color} />
          ),
        }}
      />
      <Drawer.Screen
        name="Settings"
        component={SettingsScreen}
        options={{
          drawerIcon: ({ color }) => (
            <MaterialCommunityIcons name="cog" size={24} color={color} />
          ),
        }}
      />
    </Drawer.Navigator>
  );
};

// Professional Drawer Styles
const drawerStyles = StyleSheet.create({
  container: {
    backgroundColor: '#f8fafc',
  },
  header: {
    marginBottom: 20,
  },
  headerGradient: {
    backgroundColor: theme.colors.primary,
    padding: 24,
    paddingTop: 40,
  },
  logoSection: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  logoCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  brandInfo: {
    flex: 1,
  },
  brandName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 2,
  },
  brandTagline: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.9)',
  },
  locationBadge: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    alignSelf: 'flex-start',
  },
  locationText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  navigationSection: {
    flex: 1,
    paddingTop: 8,
  },
  footer: {
    marginTop: 'auto',
    paddingBottom: 20,
  },
  footerDivider: {
    height: 1,
    backgroundColor: '#e2e8f0',
    marginHorizontal: 16,
    marginBottom: 16,
  },
  footerContent: {
    paddingHorizontal: 16,
  },
  versionInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  versionText: {
    marginLeft: 8,
    fontSize: 12,
    color: '#64748b',
  },
  madeInInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  madeInText: {
    marginLeft: 8,
    fontSize: 12,
    color: '#64748b',
  },
});

export default AppNavigator;
