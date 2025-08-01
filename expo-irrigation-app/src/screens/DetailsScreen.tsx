// 🇹🇳 DetailsScreen.tsx - Detailed Sensor Data View for Clanderyy Irrigation System
// This screen displays detailed information about individual sensors with charts and recommendations
// Features: Real-time sensor values, historical charts, statistics, Tunisian agricultural recommendations

import React, { useState, useEffect } from 'react';
import { View, ScrollView, StyleSheet, Dimensions } from 'react-native';
import { Card, Text, ActivityIndicator } from 'react-native-paper';
import { LineChart } from 'react-native-chart-kit';
import { fetchLatestData, WeatherData } from '../api/weatherService';
import { theme } from '../theme';

// Calculate chart width for responsive design
const screenWidth = Dimensions.get('window').width - 40;

export default function DetailsScreen({ route }) {
  // ===== ROUTE PARAMETERS =====
  const { sensorType } = route.params; // Get sensor type from navigation params

  // ===== STATE MANAGEMENT =====
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<WeatherData[]>([]);

  // ===== DATA LOADING =====
  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        console.log(`🔄 Loading detailed data for sensor: ${sensorType}`);
        const response = await fetchLatestData();
        setData(response.weather_data);
        console.log(`✅ Loaded ${response.weather_data.length} data points`);
      } catch (error) {
        console.error('❌ Failed to load sensor data:', error);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [sensorType]);

  // ===== SENSOR CONFIGURATION =====
  // Get sensor-specific information based on sensor type
  const getSensorInfo = () => {
    switch(sensorType) {
      case 'moisture':
        return {
          title: 'Soil Moisture',
          key: 'TDT 07 - Volumetric Water Content at 25cm',
          unit: '%',
          description: '🇹🇳 Volumetric water content measures the amount of water in soil as a percentage of the total soil volume. Critical for Tunisian agriculture.',
          color: theme.colors.primary
        };
      case 'temperature':
        return {
          title: 'Air Temperature',
          key: 'Air Temperature',
          unit: '°C',
          description: '🇹🇳 Air temperature is a measure of how hot or cold the air is. Important for crop growth in Tunisia\'s Mediterranean climate.',
          color: '#ff9800'
        };
      case 'soil-temp':
        return {
          title: 'Soil Temperature',
          key: 'TDT 07 - Soil Temperature at 25cm',
          unit: '°C',
          description: '🇹🇳 Soil temperature at 25cm depth affects plant growth and microbial activity in Tunisian soils.',
          color: '#8d6e63'
        };
      case 'soil-heat':
        return {
          title: 'Soil Heat Flux',
          key: 'Soil Heat Flux 2',
          unit: 'W/m²',
          description: '🇹🇳 Soil heat flux measures the rate of heat transfer through the soil surface. Important for energy balance in Tunisian agriculture.',
          color: '#ff6d00'
        };
      case 'abs-humidity':
        return {
          title: 'Absolute Humidity',
          key: 'Absolute Humidity',
          unit: 'g/m³',
          description: '🇹🇳 Absolute humidity is the mass of water vapor per unit volume of air. Affects evapotranspiration rates in Tunisia.',
          color: '#7b1fa2'
        };
      case 'rel-humidity':
        return {
          title: 'Relative Humidity',
          key: 'Relative Humidity',
          unit: '%',
          description: '🇹🇳 Relative humidity is the amount of moisture in the air compared to what the air can hold at that temperature. Critical for Tunisian crop management.',
          color: '#1976d2'
        };
      default:
        return {
          title: 'Unknown Sensor',
          key: '',
          unit: '',
          description: 'Sensor information not available.',
          color: theme.colors.primary
        };
    }
  };

  const sensorInfo = getSensorInfo();

  const formatChartData = () => {
    // Check if data is an array and has items
    if (!Array.isArray(data) || data.length === 0) {
      console.log(`No data available for chart: ${sensorInfo.key}`);
      return {
        labels: ['No Data'],
        datasets: [{ data: [0], color: () => sensorInfo.color, strokeWidth: 2 }],
        legend: [sensorInfo.title]
      };
    }

    try {
      return {
        labels: data.map(item => {
          try {
            const date = new Date(item.timestamp);
            return `${date.getHours()}:${date.getMinutes().toString().padStart(2, '0')}`;
          } catch (e) {
            console.error('Error formatting timestamp:', e);
            return 'N/A';
          }
        }),
        datasets: [
          {
            data: data.map(item => {
              // Safely access the data property
              const value = item && typeof item === 'object' ? (item[sensorInfo.key] || 0) : 0;
              return value;
            }),
            color: () => sensorInfo.color,
            strokeWidth: 2
          }
        ],
        legend: [sensorInfo.title]
      };
    } catch (error) {
      console.error(`Error formatting chart data for ${sensorInfo.key}:`, error);
      return {
        labels: ['Error'],
        datasets: [{ data: [0], color: () => sensorInfo.color, strokeWidth: 2 }],
        legend: [sensorInfo.title]
      };
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
        <Text style={styles.loadingText}>Loading sensor data...</Text>
      </View>
    );
  }

  const chartData = formatChartData();
  const latestValue = Array.isArray(data) && data.length > 0 && data[data.length-1][sensorInfo.key] !== undefined
    ? data[data.length-1][sensorInfo.key]
    : 0;

  return (
    <ScrollView style={styles.container}>
      <Card style={styles.card}>
        <Card.Content>
          <Text style={[styles.title, { fontWeight: 'bold', fontSize: 20 }]}>{sensorInfo.title}</Text>
          <View style={styles.valueContainer}>
            <Text style={[styles.value, { color: sensorInfo.color }]}>
              {typeof latestValue === 'number' ? latestValue.toFixed(2) : '0.00'}
            </Text>
            <Text style={styles.unit}>{sensorInfo.unit}</Text>
          </View>
          <Text style={styles.description}>{sensorInfo.description}</Text>
        </Card.Content>
      </Card>

      <Card style={styles.card}>
        <Card.Content>
          <Text style={[styles.title, { fontWeight: 'bold', fontSize: 20 }]}>Historical Data</Text>
          {chartData && (
            <LineChart
              data={chartData}
              width={screenWidth}
              height={220}
              chartConfig={{
                backgroundColor: '#ffffff',
                backgroundGradientFrom: '#ffffff',
                backgroundGradientTo: '#ffffff',
                decimalPlaces: 1,
                color: (opacity = 1) => {
                  try {
                    return `rgba(${sensorInfo.color.replace(/[^\d,]/g, '')}, ${opacity})`;
                  } catch (e) {
                    return `rgba(0, 0, 0, ${opacity})`;
                  }
                },
                labelColor: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
                style: {
                  borderRadius: 16,
                },
                propsForDots: {
                  r: '4',
                  strokeWidth: '2',
                  stroke: sensorInfo.color,
                },
              }}
              bezier
              style={styles.chart}
            />
          )}
        </Card.Content>
      </Card>

      <Card style={styles.card}>
        <Card.Content>
          <Text style={[styles.title, { fontWeight: 'bold', fontSize: 20 }]}>Statistics</Text>
          <View style={styles.statsContainer}>
            <View style={styles.statItem}>
              <Text style={styles.statLabel}>Min</Text>
              <Text style={styles.statValue}>
                {Array.isArray(data) && data.length > 0
                  ? Math.min(...data.map(item => item && typeof item === 'object' ? (item[sensorInfo.key] || 0) : 0)).toFixed(2)
                  : '0.00'} {sensorInfo.unit}
              </Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statLabel}>Max</Text>
              <Text style={styles.statValue}>
                {Array.isArray(data) && data.length > 0
                  ? Math.max(...data.map(item => item && typeof item === 'object' ? (item[sensorInfo.key] || 0) : 0)).toFixed(2)
                  : '0.00'} {sensorInfo.unit}
              </Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statLabel}>Avg</Text>
              <Text style={styles.statValue}>
                {Array.isArray(data) && data.length > 0
                  ? (data.reduce((sum, item) => sum + (item && typeof item === 'object' ? (item[sensorInfo.key] || 0) : 0), 0) / data.length).toFixed(2)
                  : '0.00'} {sensorInfo.unit}
              </Text>
            </View>
          </View>
        </Card.Content>
      </Card>

      <Card style={styles.card}>
        <Card.Content>
          <Text style={[styles.title, { fontWeight: 'bold', fontSize: 20 }]}>Recommendations</Text>
          <Text style={styles.description}>
            {getRecommendation(sensorType, latestValue)}
          </Text>
        </Card.Content>
      </Card>
    </ScrollView>
  );
}

const getRecommendation = (sensorType: string, value: number): string => {
  // Ensure value is a number
  const numValue = typeof value === 'number' ? value : 0;

  switch(sensorType) {
    case 'moisture':
      if (numValue < 20) {
        return "Soil moisture is very low. Immediate irrigation is recommended to prevent plant stress.";
      } else if (numValue < 35) {
        return "Soil moisture is below optimal levels. Consider irrigation in the next 24 hours.";
      } else if (numValue > 60) {
        return "Soil moisture is high. No irrigation needed. Monitor for potential waterlogging.";
      } else {
        return "Soil moisture is at optimal levels. No immediate action required.";
      }
    case 'temperature':
      if (numValue < 10) {
        return "Air temperature is low. Consider protective measures for cold-sensitive plants.";
      } else if (numValue > 30) {
        return "Air temperature is high. Ensure adequate irrigation to prevent heat stress.";
      } else {
        return "Air temperature is within optimal range for most plants.";
      }
    case 'soil-temp':
      if (numValue < 10) {
        return "Soil temperature is low, which may slow root development and nutrient uptake.";
      } else if (numValue > 25) {
        return "Soil temperature is high. Ensure adequate moisture to prevent root stress.";
      } else {
        return "Soil temperature is within optimal range for root development and microbial activity.";
      }
    case 'soil-heat':
      if (numValue < -10) {
        return "Soil is losing heat rapidly. This may indicate upcoming cold conditions.";
      } else if (numValue > 20) {
        return "Soil is gaining heat rapidly. Consider irrigation to prevent soil from becoming too hot.";
      } else {
        return "Soil heat flux is within normal range.";
      }
    case 'abs-humidity':
      if (numValue < 5) {
        return "Air is very dry. Plants may need more frequent irrigation.";
      } else if (numValue > 15) {
        return "Air is very humid. Be cautious of fungal diseases in plants.";
      } else {
        return "Absolute humidity is within optimal range for most plants.";
      }
    case 'rel-humidity':
      if (numValue < 30) {
        return "Relative humidity is low. Plants may experience increased water loss through transpiration.";
      } else if (numValue > 80) {
        return "Relative humidity is high. Monitor for potential fungal diseases.";
      } else {
        return "Relative humidity is within optimal range for plant health.";
      }
    default:
      return "No specific recommendations available for this sensor type.";
  }
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
    padding: 16,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
  },
  card: {
    marginBottom: 16,
    elevation: 4,
    borderRadius: 8,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  valueContainer: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginVertical: 12,
  },
  value: {
    fontSize: 36,
    fontWeight: 'bold',
  },
  unit: {
    fontSize: 18,
    marginLeft: 4,
    color: '#666',
  },
  description: {
    fontSize: 14,
    color: '#555',
    lineHeight: 20,
  },
  chart: {
    marginVertical: 8,
    borderRadius: 16,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
    padding: 10,
    backgroundColor: '#f5f5f5',
    borderRadius: 8,
    margin: 4,
  },
  statLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  statValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: theme.colors.primary,
  },
});




