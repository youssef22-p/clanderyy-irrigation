import axios from 'axios';
import {
  fetchLatestData,
  testApiConnection,
  fetchIrrigationRecommendation,
  WeatherData
} from '../../src/api/weatherService';
import { API_URL } from '../../src/config/apiConfig';

// Mock axios
jest.mock('axios', () => ({
  default: {
    get: jest.fn(),
    post: jest.fn(),
    create: jest.fn(() => ({
      get: jest.fn(),
      post: jest.fn(),
      interceptors: {
        request: { use: jest.fn() },
        response: { use: jest.fn() }
      }
    })),
    isCancel: jest.fn()
  },
  get: jest.fn(),
  post: jest.fn(),
  create: jest.fn(() => ({
    get: jest.fn(),
    post: jest.fn(),
    interceptors: {
      request: { use: jest.fn() },
      response: { use: jest.fn() }
    }
  })),
  isCancel: jest.fn()
}));

const mockedAxios = axios as jest.Mocked<typeof axios>;

describe('API Integration Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('API Connection Test', () => {
    it('should successfully test API connection', async () => {
      const mockResponse = {
        data: {
          status: 'ok',
          message: 'API is working',
          database_status: 'connected',
          users_collection_exists: true,
          weather_collection_exists: true,
          timestamp: '2024-01-15T10:00:00Z',
          version: '1.0.1'
        },
        status: 200,
      };

      mockedAxios.get.mockResolvedValueOnce(mockResponse);

      const result = await testApiConnection();

      expect(mockedAxios.get).toHaveBeenCalledWith(`${API_URL}/api/test`);
      expect(result).toBe(true);
    });

    it('should handle API connection failure', async () => {
      mockedAxios.get.mockRejectedValueOnce(new Error('Network Error'));

      await expect(testApiConnection()).rejects.toThrow('Network Error');
    });

    it('should handle API returning error status', async () => {
      const mockResponse = {
        data: {
          status: 'error',
          message: 'Database connection failed'
        },
        status: 500,
      };

      mockedAxios.get.mockResolvedValueOnce(mockResponse);

      await expect(testApiConnection()).rejects.toThrow();
    });
  });

  describe('Weather Data Fetching', () => {
    it('should successfully fetch latest weather data', async () => {
      const mockWeatherData: WeatherData[] = [
        {
          _id: '507f1f77bcf86cd799439011',
          timestamp: '2024-01-15T10:00:00Z',
          metadata: { sensor: 'TDT-07' },
          'Soil Heat Flux 2': 15.3,
          'Absolute Humidity': 12.8,
          'Relative Humidity': 65.4,
          'Air Temperature': 25.2,
          'TDT 07 - Soil Temperature at 25cm': 22.1,
          'TDT 07 - Volumetric Water Content at 25cm': 35.5,
          'Pluvio_Lag6': 0,
          predicted: false,
        }
      ];

      const mockPredictions = [
        {
          _id: '507f1f77bcf86cd799439012',
          created_at: '2024-01-15T10:00:00Z',
          prediction_for_time: '2024-01-15T10:30:00Z',
          predicted_value: 34.2,
          minutes: 30,
        }
      ];

      const mockResponse = {
        data: {
          weather_data: mockWeatherData,
          predictions: mockPredictions,
        },
        status: 200,
      };

      mockedAxios.get.mockResolvedValueOnce(mockResponse);

      const result = await fetchLatestData();

      expect(mockedAxios.get).toHaveBeenCalledWith(`${API_URL}/api/weather/latest`);
      expect(result.weather_data).toEqual(mockWeatherData);
      expect(result.predictions).toEqual(mockPredictions);
    });

    it('should handle empty weather data response', async () => {
      const mockResponse = {
        data: {
          weather_data: [],
          predictions: [],
        },
        status: 200,
      };

      mockedAxios.get.mockResolvedValueOnce(mockResponse);

      const result = await fetchLatestData();

      expect(result.weather_data).toEqual([]);
      expect(result.predictions).toEqual([]);
    });

    it('should handle weather data fetch failure', async () => {
      mockedAxios.get.mockRejectedValueOnce(new Error('Server Error'));

      await expect(fetchLatestData()).rejects.toThrow('Server Error');
    });
  });

  describe('Irrigation Recommendation Fetching', () => {
    it('should successfully fetch irrigation recommendation', async () => {
      const mockIrrigationData = {
        irrigation_recommended_mm: 5.2,
        soil_moisture: 0.355,
        field_capacity: 0.45,
        recommendation: 'Irrigation recommended',
        timestamp: '2024-01-15T10:00:00Z',
      };

      const mockResponse = {
        data: mockIrrigationData,
        status: 200,
      };

      mockedAxios.get.mockResolvedValueOnce(mockResponse);

      const result = await fetchIrrigationRecommendation();

      expect(mockedAxios.get).toHaveBeenCalledWith(`${API_URL}/api/irrigation/recommendation`);
      expect(result).toEqual(mockIrrigationData);
    });

    it('should handle no irrigation needed scenario', async () => {
      const mockIrrigationData = {
        irrigation_recommended_mm: 0,
        soil_moisture: 0.45,
        field_capacity: 0.45,
        recommendation: 'No irrigation needed',
        timestamp: '2024-01-15T10:00:00Z',
      };

      const mockResponse = {
        data: mockIrrigationData,
        status: 200,
      };

      mockedAxios.get.mockResolvedValueOnce(mockResponse);

      const result = await fetchIrrigationRecommendation();

      expect(result.irrigation_recommended_mm).toBe(0);
      expect(result.recommendation).toBe('No irrigation needed');
    });

    it('should handle irrigation recommendation fetch failure', async () => {
      mockedAxios.get.mockRejectedValueOnce(new Error('Service Unavailable'));

      await expect(fetchIrrigationRecommendation()).rejects.toThrow('Service Unavailable');
    });
  });

  describe('Data Validation', () => {
    it('should validate weather data structure', async () => {
      const mockWeatherData = [
        {
          _id: '507f1f77bcf86cd799439011',
          timestamp: '2024-01-15T10:00:00Z',
          metadata: { sensor: 'TDT-07' },
          'Soil Heat Flux 2': 15.3,
          'Absolute Humidity': 12.8,
          'Relative Humidity': 65.4,
          'Air Temperature': 25.2,
          'TDT 07 - Soil Temperature at 25cm': 22.1,
          'TDT 07 - Volumetric Water Content at 25cm': 35.5,
          'Pluvio_Lag6': 0,
          predicted: false,
        }
      ];

      const mockResponse = {
        data: {
          weather_data: mockWeatherData,
          predictions: [],
        },
        status: 200,
      };

      mockedAxios.get.mockResolvedValueOnce(mockResponse);

      const result = await fetchLatestData();
      const weatherData = result.weather_data[0];

      // Validate required fields
      expect(weatherData._id).toBeDefined();
      expect(weatherData.timestamp).toBeDefined();
      expect(weatherData['TDT 07 - Volumetric Water Content at 25cm']).toBeDefined();
      expect(weatherData['Air Temperature']).toBeDefined();
      expect(weatherData['TDT 07 - Soil Temperature at 25cm']).toBeDefined();
      expect(weatherData['Soil Heat Flux 2']).toBeDefined();
      expect(weatherData['Absolute Humidity']).toBeDefined();
      expect(weatherData['Relative Humidity']).toBeDefined();

      // Validate data types
      expect(typeof weatherData._id).toBe('string');
      expect(typeof weatherData.timestamp).toBe('string');
      expect(typeof weatherData['TDT 07 - Volumetric Water Content at 25cm']).toBe('number');
      expect(typeof weatherData['Air Temperature']).toBe('number');
    });

    it('should validate prediction data structure', async () => {
      const mockPredictions = [
        {
          _id: '507f1f77bcf86cd799439012',
          created_at: '2024-01-15T10:00:00Z',
          prediction_for_time: '2024-01-15T10:30:00Z',
          predicted_value: 34.2,
          minutes: 30,
        }
      ];

      const mockResponse = {
        data: {
          weather_data: [],
          predictions: mockPredictions,
        },
        status: 200,
      };

      mockedAxios.get.mockResolvedValueOnce(mockResponse);

      const result = await fetchLatestData();
      const prediction = result.predictions[0];

      // Validate required fields
      expect(prediction.predicted_value).toBeDefined();
      expect(prediction.minutes).toBeDefined();

      // Validate data types
      expect(typeof prediction.predicted_value).toBe('number');
      expect(typeof prediction.minutes).toBe('number');
    });
  });

  describe('Error Handling and Resilience', () => {
    it('should handle network timeout', async () => {
      const timeoutError = new Error('timeout of 5000ms exceeded');
      timeoutError.name = 'ECONNABORTED';

      mockedAxios.get.mockRejectedValueOnce(timeoutError);

      await expect(fetchLatestData()).rejects.toThrow('timeout of 5000ms exceeded');
    });

    it('should handle malformed JSON response', async () => {
      const mockResponse = {
        data: 'invalid json',
        status: 200,
      };

      mockedAxios.get.mockResolvedValueOnce(mockResponse);

      // The API should handle this gracefully
      const result = await fetchLatestData();
      expect(result).toBeDefined();
    });

    it('should handle 404 endpoint not found', async () => {
      const error = new Error('Request failed with status code 404');
      error.name = 'AxiosError';

      mockedAxios.get.mockRejectedValueOnce(error);

      await expect(fetchLatestData()).rejects.toThrow('Request failed with status code 404');
    });

    it('should handle 500 internal server error', async () => {
      const error = new Error('Request failed with status code 500');
      error.name = 'AxiosError';

      mockedAxios.get.mockRejectedValueOnce(error);

      await expect(fetchIrrigationRecommendation()).rejects.toThrow('Request failed with status code 500');
    });
  });

  describe('Performance and Load Testing', () => {
    it('should handle multiple concurrent API calls', async () => {
      const mockResponse = {
        data: {
          weather_data: [],
          predictions: [],
        },
        status: 200,
      };

      mockedAxios.get.mockResolvedValue(mockResponse);

      // Make multiple concurrent calls
      const promises = Array(5).fill(null).map(() => fetchLatestData());
      const results = await Promise.all(promises);

      expect(results).toHaveLength(5);
      expect(mockedAxios.get).toHaveBeenCalledTimes(5);
    });

    it('should handle large data responses', async () => {
      // Create a large dataset
      const largeWeatherData = Array(1000).fill(null).map((_, index) => ({
        _id: `507f1f77bcf86cd79943901${index}`,
        timestamp: '2024-01-15T10:00:00Z',
        metadata: { sensor: 'TDT-07' },
        'Soil Heat Flux 2': 15.3,
        'Absolute Humidity': 12.8,
        'Relative Humidity': 65.4,
        'Air Temperature': 25.2,
        'TDT 07 - Soil Temperature at 25cm': 22.1,
        'TDT 07 - Volumetric Water Content at 25cm': 35.5,
        'Pluvio_Lag6': 0,
        predicted: false,
      }));

      const mockResponse = {
        data: {
          weather_data: largeWeatherData,
          predictions: [],
        },
        status: 200,
      };

      mockedAxios.get.mockResolvedValueOnce(mockResponse);

      const result = await fetchLatestData();

      expect(result.weather_data).toHaveLength(1000);
      expect(result.weather_data[0]._id).toBe('507f1f77bcf86cd799439010');
      expect(result.weather_data[999]._id).toBe('507f1f77bcf86cd799439010999');
    });
  });
});
