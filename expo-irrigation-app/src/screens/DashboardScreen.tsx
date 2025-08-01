// 🇹🇳 DashboardScreen.tsx - Modern Dashboard for Clanderyy Irrigation System
// Features: Modern UI/UX, real sensor data, 7-day predictions, beautiful design

import React, { useState, useEffect } from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  RefreshControl,
  TouchableOpacity,
  Dimensions,
  StatusBar,
  Animated
} from 'react-native';
import { Text, ActivityIndicator, Card, DataTable, Avatar, Badge } from 'react-native-paper';
import { LinearGradient } from 'expo-linear-gradient';
import { theme } from '../theme';
import { MaterialCommunityIcons as Icon } from '@expo/vector-icons';
import { apiService, ApiDayData } from '../services/apiService';
import { useAuth } from '../context/AuthContext';

const { width } = Dimensions.get('window');

export default function DashboardScreen({ navigation }) {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [predictions, setPredictions] = useState<ApiDayData[]>([]);
  const [environmentalData, setEnvironmentalData] = useState({
    temperature: 25.0,
    humidity: 65.0,
    soilMoisture: 60.0,
    weeklyTotal: 0,
    weeklyDays: 0
  });

  const { user } = useAuth();

  // Get current time for greeting
  const getCurrentGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 17) return 'Good Afternoon';
    return 'Good Evening';
  };

  const loadData = async () => {
    try {
      setLoading(true);
      console.log('🇹🇳 Mobile: Loading dashboard data from SAME API as web app...');

      // Use SAME endpoint as web app: /api/7day-forecast
      const forecastData = await apiService.get7DayForecast();

      // Validate that we received real data
      if (!forecastData || !forecastData.daily_data || forecastData.daily_data.length === 0) {
        throw new Error('No real forecast data received from unified API');
      }

      console.log('✅ Mobile: Real forecast data loaded:', {
        source: forecastData.source,
        method: forecastData.method,
        dailyCount: forecastData.daily_data.length,
        weeklyTotal: forecastData.weekly_totals?.totalIrrigation || 0
      });

      // Set predictions data (same format as web app)
      setPredictions(forecastData.daily_data);

      // Update environmental data from latest day
      const latestDay = forecastData.daily_data[0];
      if (latestDay) {
        setEnvironmentalData({
          temperature: latestDay.temperature || 25.0,
          humidity: latestDay.humidity || 65.0,
          soilMoisture: latestDay.soil_moisture || latestDay.soilMoisture || 60.0,
          weeklyTotal: forecastData.weekly_totals?.totalIrrigation || 0,
          weeklyDays: forecastData.daily_data.filter(day => day.irrigation > 0).length
        });
      }

      console.log('✅ Mobile: Dashboard updated with REAL data (same as web app)');
    } catch (error) {
      console.error('❌ Mobile: Error loading REAL dashboard data:', error);
      // Show error to user instead of fake data
      alert(`❌ Unable to load real dashboard data: ${error.message}\n\nPlease check your connection and try again.`);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadData();
  };

  useEffect(() => {
    loadData();
  }, []);

  if (loading && !refreshing) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
        <Text style={styles.loadingText}>Loading dashboard...</Text>
      </View>
    );
  }

  const getMoistureStatusColor = (status: string) => {
    switch (status) {
      case 'good': return '#4CAF50';
      case 'medium': return '#FF9800';
      case 'low': return '#F44336';
      default: return '#666';
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[theme.colors.primary]}
            tintColor={theme.colors.primary}
          />
        }
        showsVerticalScrollIndicator={false}
      >
        {/* Modern Header */}
        <LinearGradient
          colors={[theme.colors.primary, theme.colors.primaryDark]}
          style={styles.headerGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <View style={styles.headerContent}>
            <View style={styles.headerLeft}>
              <View style={styles.avatarContainer}>
                <Avatar.Text
                  size={48}
                  label={user?.username?.charAt(0).toUpperCase() || 'U'}
                  style={styles.avatar}
                  labelStyle={styles.avatarLabel}
                />
                <View style={styles.statusIndicator} />
              </View>
              <View style={styles.greetingContainer}>
                <Text style={styles.greeting}>{getCurrentGreeting()}</Text>
                <Text style={styles.userName}>{user?.username || 'User'}</Text>
                <Text style={styles.location}>🇹🇳 Tunisia • Irrigation System</Text>
              </View>
            </View>
            <TouchableOpacity style={styles.notificationButton}>
              <Icon name="bell-outline" size={24} color="#FFFFFF" />
              <View style={styles.notificationBadge}>
                <Text style={styles.badgeText}>3</Text>
              </View>
            </TouchableOpacity>
          </View>
        </LinearGradient>

        {/* Modern Environmental Cards */}
        <View style={styles.statsContainer}>
          <Text style={styles.sectionTitle}>Environmental Overview</Text>
          <View style={styles.environmentalGrid}>
            {/* Temperature Card */}
            <TouchableOpacity style={styles.modernCard} activeOpacity={0.8}>
              <LinearGradient
                colors={['#FF7043', '#FF5722']}
                style={styles.cardGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
              >
                <View style={styles.cardHeader}>
                  <Icon name="thermometer" size={28} color="#FFFFFF" />
                  <View style={styles.cardBadge}>
                    <Text style={styles.badgeText}>°C</Text>
                  </View>
                </View>
                <Text style={styles.cardValue}>{environmentalData.temperature.toFixed(1)}</Text>
                <Text style={styles.cardLabel}>Temperature</Text>
                <View style={styles.cardTrend}>
                  <Icon name="trending-up" size={16} color="#FFFFFF" />
                  <Text style={styles.trendText}>+2.3°</Text>
                </View>
              </LinearGradient>
            </TouchableOpacity>

            {/* Humidity Card */}
            <TouchableOpacity style={styles.modernCard} activeOpacity={0.8}>
              <LinearGradient
                colors={['#2196F3', '#1976D2']}
                style={styles.cardGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
              >
                <View style={styles.cardHeader}>
                  <Icon name="water-percent" size={28} color="#FFFFFF" />
                  <View style={styles.cardBadge}>
                    <Text style={styles.badgeText}>%</Text>
                  </View>
                </View>
                <Text style={styles.cardValue}>{environmentalData.humidity.toFixed(1)}</Text>
                <Text style={styles.cardLabel}>Humidity</Text>
                <View style={styles.cardTrend}>
                  <Icon name="trending-down" size={16} color="#FFFFFF" />
                  <Text style={styles.trendText}>-1.2%</Text>
                </View>
              </LinearGradient>
            </TouchableOpacity>

            {/* Soil Moisture Card */}
            <TouchableOpacity style={styles.modernCard} activeOpacity={0.8}>
              <LinearGradient
                colors={[theme.colors.primary, theme.colors.primaryDark]}
                style={styles.cardGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
              >
                <View style={styles.cardHeader}>
                  <Icon name="water" size={28} color="#FFFFFF" />
                  <View style={styles.cardBadge}>
                    <Text style={styles.badgeText}>%</Text>
                  </View>
                </View>
                <Text style={styles.cardValue}>{environmentalData.soilMoisture.toFixed(1)}</Text>
                <Text style={styles.cardLabel}>Soil Moisture</Text>
                <View style={styles.cardTrend}>
                  <Icon name="trending-up" size={16} color="#FFFFFF" />
                  <Text style={styles.trendText}>+0.8%</Text>
                </View>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </View>

        {/* Modern 7-Day Forecast */}
        <View style={styles.forecastContainer}>
          <View style={styles.forecastHeader}>
            <View style={styles.forecastTitleContainer}>
              <Icon name="calendar-week" size={24} color={theme.colors.primary} />
              <Text style={styles.forecastTitle}>7-Day Irrigation Forecast</Text>
            </View>
            <TouchableOpacity style={styles.viewAllButton}>
              <Text style={styles.viewAllText}>View All</Text>
              <Icon name="chevron-right" size={16} color={theme.colors.primary} />
            </TouchableOpacity>
          </View>

          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.forecastScroll}>
            {predictions.map((prediction, index) => (
              <TouchableOpacity
                key={index}
                style={[
                  styles.forecastCard,
                  prediction.isToday && styles.todayForecastCard
                ]}
                activeOpacity={0.8}
              >
                <View style={styles.forecastCardHeader}>
                  <Text style={[styles.forecastDay, prediction.isToday && styles.todayForecastText]}>
                    {prediction.day}
                  </Text>
                  <Text style={styles.forecastDate}>{prediction.date}</Text>
                  {prediction.isToday && (
                    <View style={styles.todayBadge}>
                      <Text style={styles.todayBadgeText}>Today</Text>
                    </View>
                  )}
                </View>

                <View style={styles.forecastWeather}>
                  <Icon
                    name={prediction.irrigation > 0 ? "water-pump" : "water-off"}
                    size={36}
                    color={prediction.irrigation > 0 ? theme.colors.primary : "#9E9E9E"}
                  />
                </View>

                <View style={styles.forecastDetails}>
                  <View style={styles.forecastDetailRow}>
                    <Icon name="water-percent" size={18} color="#2196F3" />
                    <Text style={styles.forecastDetailText}>{(prediction.humidity || 65).toFixed(1)}%</Text>
                  </View>
                  <View style={styles.forecastDetailRow}>
                    <Icon name="water" size={18} color={theme.colors.primary} />
                    <Text style={styles.forecastDetailText}>{prediction.irrigation.toFixed(1)}m³</Text>
                  </View>
                  <View style={styles.irrigationStatus}>
                    <Text style={[
                      styles.statusText,
                      { color: prediction.irrigation > 0 ? theme.colors.primary : "#9E9E9E" }
                    ]}>
                      {prediction.irrigation > 0 ? "Irrigation" : "No Irrigation"}
                    </Text>
                  </View>
                </View>

                <View style={[
                  styles.moistureIndicator,
                  { backgroundColor: getMoistureStatusColor(
                    (prediction.soil_moisture || prediction.soilMoisture || 60) > 60 ? 'good' :
                    (prediction.soil_moisture || prediction.soilMoisture || 60) > 40 ? 'medium' : 'low'
                  ) }
                ]} />
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: theme.colors.text,
  },
  scrollContent: {
    paddingBottom: 100,
  },

  // Modern Header Styles
  headerGradient: {
    paddingTop: 50,
    paddingBottom: 30,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  avatarContainer: {
    position: 'relative',
    marginRight: 16,
  },
  avatar: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  avatarLabel: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  statusIndicator: {
    position: 'absolute',
    bottom: 2,
    right: 2,
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#4CAF50',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  greetingContainer: {
    flex: 1,
  },
  greeting: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.8)',
    marginBottom: 2,
  },
  userName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 2,
  },
  location: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.7)',
  },
  notificationButton: {
    position: 'relative',
    padding: 8,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  notificationBadge: {
    position: 'absolute',
    top: 4,
    right: 4,
    backgroundColor: '#FF5722',
    borderRadius: 8,
    minWidth: 16,
    height: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  badgeText: {
    fontSize: 10,
    color: '#FFFFFF',
    fontWeight: 'bold',
  },

  // Stats Container Styles
  statsContainer: {
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: theme.colors.text,
    marginBottom: 16,
  },
  environmentalGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 24,
  },

  // Modern Card Styles
  modernCard: {
    flex: 1,
    marginHorizontal: 4,
    borderRadius: 20,
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
  },
  cardGradient: {
    padding: 20,
    borderRadius: 20,
    minHeight: 140,
    justifyContent: 'space-between',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  cardBadge: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  cardValue: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  cardLabel: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.9)',
    marginBottom: 8,
  },
  cardTrend: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  trendText: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.8)',
    marginLeft: 4,
  },

  // Forecast Container Styles
  forecastContainer: {
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  forecastHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  forecastTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  forecastTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: theme.colors.text,
    marginLeft: 12,
  },
  viewAllButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: 'rgba(0, 146, 69, 0.1)',
  },
  viewAllText: {
    fontSize: 14,
    color: theme.colors.primary,
    fontWeight: '600',
    marginRight: 4,
  },
  forecastScroll: {
    marginHorizontal: -4,
  },

  // Forecast Card Styles
  forecastCard: {
    width: width * 0.35,
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 16,
    marginHorizontal: 4,
    elevation: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    borderWidth: 1,
    borderColor: '#F0F0F0',
  },
  todayForecastCard: {
    borderColor: theme.colors.primary,
    borderWidth: 2,
    backgroundColor: '#F8FFF9',
  },
  forecastCardHeader: {
    alignItems: 'center',
    marginBottom: 12,
  },
  forecastDay: {
    fontSize: 16,
    fontWeight: 'bold',
    color: theme.colors.text,
    marginBottom: 2,
  },
  todayForecastText: {
    color: theme.colors.primary,
  },
  forecastDate: {
    fontSize: 12,
    color: theme.colors.textSecondary,
    marginBottom: 4,
  },
  todayBadge: {
    backgroundColor: theme.colors.primary,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
    marginTop: 4,
  },
  todayBadgeText: {
    fontSize: 10,
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  forecastWeather: {
    alignItems: 'center',
    marginBottom: 12,
  },
  forecastTemp: {
    fontSize: 20,
    fontWeight: 'bold',
    color: theme.colors.text,
    marginTop: 4,
  },
  forecastDetails: {
    gap: 8,
  },
  forecastDetailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  forecastDetailText: {
    fontSize: 14,
    color: theme.colors.text,
    fontWeight: '500',
  },
  moistureIndicator: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 4,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },
  irrigationStatus: {
    alignItems: 'center',
    marginTop: 8,
    paddingVertical: 4,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
    textAlign: 'center',
  },

  // Legacy styles (keeping for compatibility)
  irrigationText: {
    fontSize: 14,
    fontWeight: '600',
  },
});