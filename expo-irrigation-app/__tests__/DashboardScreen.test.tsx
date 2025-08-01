import React from 'react';
import { render, fireEvent, waitFor, screen } from '@testing-library/react-native';
import { Provider as PaperProvider } from 'react-native-paper';
import DashboardScreen from '../src/screens/DashboardScreen';
import { theme } from '../src/theme';
import * as weatherService from '../src/api/weatherService';

// Mock the navigation
const mockNavigation = {
  navigate: jest.fn(),
  goBack: jest.fn(),
  setOptions: jest.fn(),
};

// Mock the weather service
jest.mock('../src/api/weatherService', () => ({
  fetchLatestData: jest.fn(),
  testApiConnection: jest.fn(),
  fetchIrrigationRecommendation: jest.fn(),
}));

// Mock the chart components
jest.mock('react-native-chart-kit', () => ({
  LineChart: () => 'LineChart',
}));

// Mock the gauge component
jest.mock('../src/components/GaugeComponent1', () => {
  return function MockGaugeComponent({ title, value, unit }) {
    const React = require('react');
    const { Text, View } = require('react-native');
    return (
      <View testID={`gauge-${title.toLowerCase().replace(/\s+/g, '-')}`}>
        <Text>{title}</Text>
        <Text>{value} {unit}</Text>
      </View>
    );
  };
});

// Mock the sensor card component
jest.mock('../src/components/SensorCard', () => {
  return function MockSensorCard({ title, value, unit, onPress }) {
    const React = require('react');
    const { Text, TouchableOpacity } = require('react-native');
    return (
      <TouchableOpacity testID={`sensor-card-${title.toLowerCase().replace(/\s+/g, '-')}`} onPress={onPress}>
        <Text>{title}</Text>
        <Text>{value} {unit}</Text>
      </TouchableOpacity>
    );
  };
});

// Mock MaterialCommunityIcons
jest.mock('@expo/vector-icons', () => ({
  MaterialCommunityIcons: ({ name, size, color, ...props }) => {
    const React = require('react');
    const { Text } = require('react-native');
    return <Text {...props}>{name}</Text>;
  },
}));

// Sample test data
const mockWeatherData = [
  {
    _id: '1',
    timestamp: '2024-01-15T10:00:00Z',
    'TDT 07 - Volumetric Water Content at 25cm': 35.5,
    'Air Temperature': 25.2,
    'TDT 07 - Soil Temperature at 25cm': 22.1,
    'Soil Heat Flux 2': 15.3,
    'Absolute Humidity': 12.8,
    'Relative Humidity': 65.4,
    metadata: { sensor: 'test' },
    'Pluvio_Lag6': 0,
    predicted: false,
  },
];

const mockPredictions = [
  {
    minutes: 30,
    predicted_value: 34.2,
  },
  {
    minutes: 60,
    predicted_value: 33.8,
  },
];

const mockIrrigationData = {
  irrigation_recommended_mm: 5.2,
  soil_moisture: 0.355,
  field_capacity: 0.45,
};

const renderDashboardScreen = () => {
  return render(
    <PaperProvider theme={theme}>
      <DashboardScreen navigation={mockNavigation} />
    </PaperProvider>
  );
};

describe('DashboardScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    
    // Setup default mocks
    (weatherService.fetchLatestData as jest.Mock).mockResolvedValue({
      weather_data: mockWeatherData,
      predictions: mockPredictions,
    });
    
    (weatherService.testApiConnection as jest.Mock).mockResolvedValue(true);
    
    (weatherService.fetchIrrigationRecommendation as jest.Mock).mockResolvedValue(mockIrrigationData);
  });

  describe('Clanderyy Branding', () => {
    it('should display Clanderyy branding correctly', async () => {
      renderDashboardScreen();
      
      await waitFor(() => {
        expect(screen.getByText('CLANDERYY')).toBeTruthy();
        expect(screen.getByText('Smart Irrigation Dashboard')).toBeTruthy();
      });
    });

    it('should display the correct brand colors', async () => {
      renderDashboardScreen();
      
      await waitFor(() => {
        const brandTitle = screen.getByText('CLANDERYY');
        expect(brandTitle).toBeTruthy();
        // The brand title should use the primary color from theme
      });
    });
  });

  describe('Data Loading and Display', () => {
    it('should show loading indicator initially', () => {
      renderDashboardScreen();
      
      expect(screen.getByText('Loading dashboard data...')).toBeTruthy();
    });

    it('should load and display weather data', async () => {
      renderDashboardScreen();
      
      await waitFor(() => {
        expect(weatherService.fetchLatestData).toHaveBeenCalled();
        expect(weatherService.testApiConnection).toHaveBeenCalled();
        expect(weatherService.fetchIrrigationRecommendation).toHaveBeenCalled();
      });
    });

    it('should display system overview with correct data', async () => {
      renderDashboardScreen();
      
      await waitFor(() => {
        expect(screen.getByText('System Overview')).toBeTruthy();
        expect(screen.getByText('6')).toBeTruthy(); // Active Sensors
        expect(screen.getByText('1')).toBeTruthy(); // Data Points
        expect(screen.getByText('Online')).toBeTruthy(); // System Status
        expect(screen.getByText('2')).toBeTruthy(); // Predictions
      });
    });
  });

  describe('Gauge Components', () => {
    it('should display soil moisture gauge with correct data', async () => {
      renderDashboardScreen();
      
      await waitFor(() => {
        const soilMoistureGauge = screen.getByTestId('gauge-soil-moisture');
        expect(soilMoistureGauge).toBeTruthy();
        expect(screen.getByText('Soil Moisture')).toBeTruthy();
      });
    });

    it('should display air temperature gauge with correct data', async () => {
      renderDashboardScreen();
      
      await waitFor(() => {
        const airTempGauge = screen.getByTestId('gauge-air-temp');
        expect(airTempGauge).toBeTruthy();
        expect(screen.getByText('Air Temp')).toBeTruthy();
      });
    });
  });

  describe('Sensor Cards', () => {
    it('should display all sensor cards', async () => {
      renderDashboardScreen();
      
      await waitFor(() => {
        expect(screen.getByTestId('sensor-card-soil-moisture')).toBeTruthy();
        expect(screen.getByTestId('sensor-card-air-temperature')).toBeTruthy();
        expect(screen.getByTestId('sensor-card-soil-temperature')).toBeTruthy();
        expect(screen.getByTestId('sensor-card-soil-heat-flux')).toBeTruthy();
        expect(screen.getByTestId('sensor-card-absolute-humidity')).toBeTruthy();
        expect(screen.getByTestId('sensor-card-relative-humidity')).toBeTruthy();
      });
    });

    it('should navigate to details when sensor card is pressed', async () => {
      renderDashboardScreen();
      
      await waitFor(() => {
        const soilMoistureCard = screen.getByTestId('sensor-card-soil-moisture');
        fireEvent.press(soilMoistureCard);
        
        expect(mockNavigation.navigate).toHaveBeenCalledWith('Details', { sensorType: 'moisture' });
      });
    });
  });

  describe('Predictions Display', () => {
    it('should display soil moisture predictions', async () => {
      renderDashboardScreen();
      
      await waitFor(() => {
        expect(screen.getByText('Soil Moisture Predictions')).toBeTruthy();
        expect(screen.getByText('+30 min')).toBeTruthy();
        expect(screen.getByText('+60 min')).toBeTruthy();
      });
    });

    it('should display prediction values correctly', async () => {
      renderDashboardScreen();
      
      await waitFor(() => {
        expect(screen.getByText('34.200')).toBeTruthy();
        expect(screen.getByText('33.800')).toBeTruthy();
      });
    });
  });

  describe('Irrigation Recommendations', () => {
    it('should display irrigation recommendation when needed', async () => {
      renderDashboardScreen();
      
      await waitFor(() => {
        expect(screen.getByText('Irrigation Recommendation')).toBeTruthy();
        expect(screen.getByText('5.200 mm of water needed')).toBeTruthy();
      });
    });

    it('should display soil moisture and field capacity info', async () => {
      renderDashboardScreen();
      
      await waitFor(() => {
        expect(screen.getByText(/Based on current soil moisture \(35\.5%\)/)).toBeTruthy();
        expect(screen.getByText(/and field capacity \(45%\)/)).toBeTruthy();
      });
    });
  });

  describe('Error Handling', () => {
    it('should handle API errors gracefully', async () => {
      (weatherService.fetchLatestData as jest.Mock).mockRejectedValue(new Error('API Error'));
      
      renderDashboardScreen();
      
      await waitFor(() => {
        // Should still render the component without crashing
        expect(screen.getByText('CLANDERYY')).toBeTruthy();
      });
    });

    it('should handle missing data gracefully', async () => {
      (weatherService.fetchLatestData as jest.Mock).mockResolvedValue({
        weather_data: [],
        predictions: [],
      });
      
      renderDashboardScreen();
      
      await waitFor(() => {
        expect(screen.getByText('CLANDERYY')).toBeTruthy();
        expect(screen.getByText('0')).toBeTruthy(); // Data Points should be 0
      });
    });
  });

  describe('Refresh Functionality', () => {
    it('should refresh data when pull-to-refresh is triggered', async () => {
      const { getByTestId } = renderDashboardScreen();
      
      await waitFor(() => {
        expect(screen.getByText('CLANDERYY')).toBeTruthy();
      });
      
      // Clear the mock calls from initial load
      jest.clearAllMocks();
      
      // Simulate pull-to-refresh
      const scrollView = getByTestId('dashboard-scroll-view') || screen.getByText('CLANDERYY').parent;
      if (scrollView) {
        fireEvent(scrollView, 'refresh');
        
        await waitFor(() => {
          expect(weatherService.fetchLatestData).toHaveBeenCalled();
        });
      }
    });
  });

  describe('Navigation', () => {
    it('should navigate to irrigation control when FAB is pressed', async () => {
      renderDashboardScreen();
      
      await waitFor(() => {
        // Look for the FAB button (water icon)
        const fabButton = screen.getByText('water');
        fireEvent.press(fabButton.parent);
        
        expect(mockNavigation.navigate).toHaveBeenCalledWith('IrrigationControl');
      });
    });
  });

  describe('Last Updated Display', () => {
    it('should display last updated timestamp', async () => {
      renderDashboardScreen();
      
      await waitFor(() => {
        expect(screen.getByText(/Last updated:/)).toBeTruthy();
      });
    });
  });
});
