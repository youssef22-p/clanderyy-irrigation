// 🇹🇳 weatherService.ts - Weather and Irrigation Data API Service for Clanderyy Irrigation System
// This service handles all weather data, predictions, and irrigation-related API calls to the Flask backend
// Features: Latest sensor data, 7-day predictions, irrigation recommendations, Tunisian cost calculations

import axios from 'axios';
import { API_URL } from '../config/apiConfig';
import { getAuthHeaders } from './authService';

// ===== TYPE DEFINITIONS =====
// Interface for weather sensor data from MongoDB
export interface WeatherData {
  _id: string;
  timestamp: string;
  metadata: {
    sensor: string;
  };
  'Soil Heat Flux 2': number;
  'Absolute Humidity': number;
  'Relative Humidity': number;
  'Air Temperature': number;
  'TDT 07 - Soil Temperature at 25cm': number;
  'TDT 07 - Volumetric Water Content at 25cm': number;
  'Pluvio_Lag6': number;
  predicted: boolean;
}

// Interface for API response structure
export interface ApiResponse {
  success: any;
  weather_data: WeatherData[];
  prediction: WeatherData | null;
}

// ===== MAIN DATA FETCHING FUNCTIONS =====
// Fetch latest weather data and predictions from Flask backend
export const fetchLatestData = async (): Promise<{
  weather_data: WeatherData[];
  predictions: any[];
  weekly_summary?: any;
  system_specs?: any;
}> => {
  try {
    console.log(`🔄 Fetching latest data from: ${API_URL}/api/latest-data`);
    console.log(`🔄 API_URL configured as: ${API_URL}`);

    // Get authentication headers for secure API access
    const headers = await getAuthHeaders();
    console.log('🔑 Using auth headers:', headers);

    // Step 1: Fetch current weather data from Flask backend
    const weatherResponse = await axios.get(`${API_URL}/api/latest-data`, { headers });
    console.log('✅ Weather response received, status:', weatherResponse.status);

    // Log the full response structure for debugging
    console.log('📊 Weather response structure:', JSON.stringify(Object.keys(weatherResponse.data)));

    // Check if weather_data exists and log its length
    if (weatherResponse.data.weather_data) {
      console.log(`📊 Found ${weatherResponse.data.weather_data.length} weather data records`);

      // Log the first and last weather data records for debugging
      if (weatherResponse.data.weather_data.length > 0) {
        const firstRecord = weatherResponse.data.weather_data[0];
        const lastRecord = weatherResponse.data.weather_data[weatherResponse.data.weather_data.length - 1];

        console.log('📊 First weather record:', JSON.stringify(firstRecord));
        console.log('📊 Last weather record:', JSON.stringify(lastRecord));

        // Log specific Tunisian sensor values from the last record
        console.log('🇹🇳 Last record sensor values:');
        console.log('- Soil Moisture:', lastRecord['TDT 07 - Volumetric Water Content at 25cm']);
        console.log('- Air Temperature:', lastRecord['Air Temperature']);
        console.log('- Soil Temperature:', lastRecord['TDT 07 - Soil Temperature at 25cm']);
        console.log('- Humidity:', lastRecord['Relative Humidity']);
      }
    } else {
      console.log('⚠️ No weather_data found in response');
    }

    // Step 2: Fetch 7-day predictions with Tunisian irrigation cost calculations
    console.log(`🔄 Fetching predictions from: ${API_URL}/api/predictions`);
    const predictionsResponse = await axios.get(`${API_URL}/api/predictions`, {
      headers,
      timeout: 30000 // 30 second timeout for LSTM model processing
    });
    console.log('✅ Predictions response received, status:', predictionsResponse.status);
    console.log('📊 Predictions response keys:', Object.keys(predictionsResponse.data));

    // Log prediction data with Tunisian irrigation information
    if (predictionsResponse.data && predictionsResponse.data.predictions) {
      console.log(`🇹🇳 Found ${predictionsResponse.data.predictions.length} prediction records with irrigation costs`);

      // Log the first prediction with Tunisian data
      if (predictionsResponse.data.predictions.length > 0) {
        console.log('🇹🇳 First prediction with costs:', JSON.stringify(predictionsResponse.data.predictions[0]));
      }
    } else {
      console.log('⚠️ No predictions found in response');
    }

    // Step 3: Process and validate weather data array
    let weatherData: WeatherData[] = [];
    if (Array.isArray(weatherResponse.data?.weather_data)) {
      weatherData = weatherResponse.data.weather_data;
    } else if (typeof weatherResponse.data?.weather_data === 'object') {
      // If it's an object but not an array, try to convert it
      console.log('⚠️ Weather data is an object, attempting to convert to array');
      try {
        weatherData = Object.values(weatherResponse.data.weather_data);
      } catch (e) {
        console.error('❌ Failed to convert weather data object to array:', e);
      }
    } else {
      console.warn('⚠️ Weather data is not an array or object, using empty array');
    }

    // Step 4: Process and validate predictions array with Tunisian irrigation data
    let predictions: any[] = [];
    if (Array.isArray(predictionsResponse.data?.predictions)) {
      predictions = predictionsResponse.data.predictions;
    } else if (typeof predictionsResponse.data?.predictions === 'object') {
      // If it's an object but not an array, try to convert it
      console.log('⚠️ Predictions is an object, attempting to convert to array');
      try {
        predictions = Object.values(predictionsResponse.data.predictions);
      } catch (e) {
        console.error('❌ Failed to convert predictions object to array:', e);
      }
    } else {
      console.warn('⚠️ Predictions is not an array or object, using empty array');
    }

    console.log(`✅ Returning ${weatherData.length} weather records and ${predictions.length} predictions with Tunisian irrigation data`);

    return {
      weather_data: weatherData,
      predictions: predictions,
      weekly_summary: predictionsResponse.data?.weekly_summary, // Weekly cost summary
      system_specs: predictionsResponse.data?.system_specs // Tunisian system specifications
    };
  } catch (error) {
    console.error('Error fetching data:', error);
    if (axios.isAxiosError(error)) {
      console.error('Response data:', error.response?.data);
      console.error('Response status:', error.response?.status);
      console.error('Request URL:', error.config?.url);
    }
    console.log('Returning empty arrays due to error');
    return {
      weather_data: [],
      predictions: [],
      weekly_summary: null,
      system_specs: null
    };
  }
};

// ===== API CONNECTION TESTING =====
// Test connection to Flask backend /api/test endpoint
export const testApiConnection = async (): Promise<any> => {
  try {
    console.log(`🔄 Testing API connection: ${API_URL}/api/test`);
    console.log(`🔄 API_URL configured as: ${API_URL}`);

    // Test endpoint doesn't require authentication - public endpoint
    const response = await axios.get(`${API_URL}/api/test`, {
      timeout: 10000, // 10 second timeout for Tunisian network conditions
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      }
    });
    console.log('✅ Test response status:', response.status);
    console.log('✅ Test response data:', response.data);
    return {
      success: true,
      message: '🇹🇳 Clanderyy API connection successful',
      data: response.data
    };
  } catch (error) {
    console.error('❌ Test API error:', error);
    if (axios.isAxiosError(error)) {
      console.error('❌ Test response:', error.response?.data);
      console.error('❌ Test status:', error.response?.status);

      // Return a structured error response instead of throwing
      return {
        success: false,
        message: error.message || '🇹🇳 Clanderyy API connection failed',
        status: error.response?.status || 'unknown',
        error: true
      };
    }

    // For non-Axios errors
    return {
      success: false,
      message: error instanceof Error ? error.message : 'Unknown error occurred',
      error: true
    };
  }
};

// ===== IRRIGATION RECOMMENDATION FUNCTIONS =====
// Fetch current irrigation recommendation with Tunisian cost calculations
export const fetchIrrigationRecommendation = async (): Promise<any> => {
  try {
    console.log(`🔄 Fetching irrigation data from: ${API_URL}/api/irrigation`);
    console.log(`🔄 API_URL configured as: ${API_URL}`);

    // Get authentication headers for secure access
    const headers = await getAuthHeaders();
    console.log('🔑 Using auth headers for irrigation:', headers);

    const response = await axios.get(`${API_URL}/api/irrigation`, {
      headers,
      timeout: 15000 // 15 second timeout for irrigation calculations
    });
    console.log('✅ Irrigation response received, status:', response.status);
    console.log('💧 Irrigation response data with Tunisian costs:', response.data);

    // Validate the response data structure
    if (response.data && typeof response.data === 'object') {
      return response.data;
    } else {
      console.warn('⚠️ Invalid irrigation data format, returning default Tunisian values');
      return {
        soil_moisture: 0.3,
        field_capacity: 0.5953, // Tunisian field capacity
        root_depth_mm: 250,
        irrigation_recommended_mm: 0
      };
    }
  } catch (error) {
    console.error('❌ Error fetching irrigation recommendation:', error);
    if (axios.isAxiosError(error)) {
      console.error('❌ Response data:', error.response?.data);
      console.error('❌ Response status:', error.response?.status);
    }

    // Return default Tunisian values instead of throwing
    console.log('⚠️ Returning default Tunisian irrigation values due to error');
    return {
      soil_moisture: 0.3,
      field_capacity: 0.5953, // Tunisian field capacity
      root_depth_mm: 250,
      irrigation_recommended_mm: 0,
      error: true
    };
  }
};

// Fetch 7-day irrigation forecast with Tunisian cost analysis (DEPRECATED - use fetchLatestData predictions instead)
export const fetchIrrigationForecast = async (): Promise<any> => {
  try {
    console.log(`🔄 Fetching 7-day irrigation forecast from: ${API_URL}/api/irrigation-forecast`);

    // Get authentication headers for secure access
    const headers = await getAuthHeaders();
    console.log('🔑 Using auth headers for irrigation forecast:', headers);

    const response = await axios.get(`${API_URL}/api/irrigation-forecast`, { headers });
    console.log('✅ Irrigation forecast response:', response.data);

    // Validate the response data structure
    if (response.data && response.data.forecast && Array.isArray(response.data.forecast)) {
      return response.data;
    } else {
      console.warn('⚠️ Invalid irrigation forecast format, returning default Tunisian values');
      return {
        forecast: [],
        field_capacity: 0.5953, // Tunisian field capacity
        root_depth_mm: 250,
        total_days: 0,
        error: true
      };
    }
  } catch (error) {
    console.error('❌ Error fetching irrigation forecast:', error);
    if (axios.isAxiosError(error)) {
      console.error('❌ Response data:', error.response?.data);
      console.error('❌ Response status:', error.response?.status);
    }

    // Return default Tunisian values instead of throwing
    console.log('⚠️ Returning default Tunisian irrigation forecast due to error');
    return {
      forecast: [],
      field_capacity: 0.5953, // Tunisian field capacity
      root_depth_mm: 250,
      total_days: 0,
      error: true
    };
  }
};
