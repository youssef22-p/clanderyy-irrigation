// 🇹🇳 apiService.ts - Unified API Service for Mobile App
// Uses SAME endpoints as web app to ensure identical data
// Connects to: http://192.168.1.8:5002/api/ (network IP for mobile access)

export interface ApiDayData {
  day: string;
  date: string;
  isToday: boolean;
  temperature?: number;
  humidity?: number;
  soil_moisture?: number;
  soilMoisture?: number;
  irrigation: number;
  waterCost: number;
  electricityCost: number;
  co2Impact: number;
}

export interface ApiWeeklyTotals {
  totalIrrigation: number;
  totalWaterCost: number;
  totalElectricityCost: number;
  totalCost: number;
  totalCO2: number;
}

export interface Api7DayForecast {
  daily_data: ApiDayData[];
  weekly_totals: ApiWeeklyTotals;
  source: string;
  method: string;
  generated_at: string;
  platform?: string;
  mobile_optimized?: boolean;
}

export interface ApiLatestData {
  sensor_data: {
    soil_moisture_sensor: number;
    soil_temperature: number;
    air_temperature: number;
    humidity: number;
  };
  irrigation_recommendation: {
    irrigation_needed_mm: number;
    irrigation_status: string;
    irrigation_message: string;
  };
  cost_analysis: {
    water_volume_m3: number;
    electrical_consumption_kwh: number;
    electricity_cost_tnd: number;
    water_cost_tnd: number;
    total_cost_tnd: number;
    co2_emissions_kg: number;
  };
}

export interface ApiTestResponse {
  status: string;
  message: string;
  timestamp: string;
  platform: string;
}

class ApiService {
  private static instance: ApiService;
  // Use network IP for mobile app to connect to Flask backend (same as web app)
  private readonly BASE_URL = 'http://192.168.1.8:5002/api';
  private cache: Map<string, { data: any; timestamp: number }> = new Map();
  private readonly CACHE_DURATION = 30 * 1000; // 30 seconds (shorter for real-time data)

  static getInstance(): ApiService {
    if (!ApiService.instance) {
      ApiService.instance = new ApiService();
    }
    return ApiService.instance;
  }

  /**
   * Generic fetch method with error handling and caching
   */
  private async fetchWithCache<T>(endpoint: string, cacheKey: string): Promise<T> {
    // Check cache first
    const cached = this.cache.get(cacheKey);
    if (cached && (Date.now() - cached.timestamp) < this.CACHE_DURATION) {
      console.log(`📋 Mobile: Using cached data for ${endpoint}`);
      return cached.data;
    }

    try {
      console.log(`🇹🇳 Mobile: Fetching REAL data from: ${this.BASE_URL}${endpoint}`);

      const response = await fetch(`${this.BASE_URL}${endpoint}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'User-Agent': 'Clanderyy-Mobile/1.0 (Expo/React-Native)', // Mobile platform detection
          'X-Platform': 'mobile',
          'X-Client': 'expo-app'
        },
        // No timeout - wait for real data
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const data: T = await response.json();

      // Cache the result
      this.cache.set(cacheKey, {
        data,
        timestamp: Date.now()
      });

      console.log(`✅ Mobile: Successfully fetched REAL data from ${endpoint}`);
      return data;

    } catch (error) {
      console.error(`❌ Mobile: Error fetching from ${endpoint}:`, error);

      // Return cached data if available, even if expired
      const cached = this.cache.get(cacheKey);
      if (cached) {
        console.log(`📋 Mobile: Using expired cache for ${endpoint} due to error`);
        return cached.data;
      }

      throw error;
    }
  }

  /**
   * Fetch 7-day forecast from Flask API (SAME endpoint as web app)
   */
  async get7DayForecast(): Promise<Api7DayForecast> {
    return this.fetchWithCache<Api7DayForecast>('/7day-forecast', '7day-forecast');
  }

  /**
   * Fetch latest sensor data from Flask API
   */
  async getLatestData(): Promise<ApiLatestData> {
    return this.fetchWithCache<ApiLatestData>('/latest-data', 'latest-data');
  }

  /**
   * Test API connection with detailed response
   */
  async testConnection(): Promise<ApiTestResponse> {
    try {
      console.log('🇹🇳 Mobile: Testing API connection...');
      const response = await fetch(`${this.BASE_URL}/test`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'User-Agent': 'Clanderyy-Mobile/1.0 (Expo/React-Native)',
          'X-Platform': 'mobile',
          'X-Client': 'expo-app'
        }
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();
      console.log('✅ Mobile: API connection successful');
      return data;
    } catch (error) {
      console.error('❌ Mobile: API connection test failed:', error);
      throw error;
    }
  }

  /**
   * Fetch all data needed for dashboard (combines multiple endpoints)
   */
  async getAllDashboardData(): Promise<{
    forecast: Api7DayForecast;
    latestData: ApiLatestData;
    connectionTest: ApiTestResponse;
  }> {
    try {
      console.log('🇹🇳 Mobile: Fetching all dashboard data...');

      const [forecast, latestData, connectionTest] = await Promise.all([
        this.get7DayForecast(),
        this.getLatestData(),
        this.testConnection()
      ]);

      console.log('✅ Mobile: All dashboard data fetched successfully');
      return { forecast, latestData, connectionTest };
    } catch (error) {
      console.error('❌ Mobile: Error fetching dashboard data:', error);
      throw error;
    }
  }

  /**
   * Clear all cached data
   */
  clearCache(): void {
    this.cache.clear();
    console.log('🗑️ API cache cleared');
  }

  /**
   * Get cache status for debugging
   */
  getCacheStatus(): { [key: string]: { age: number; expired: boolean } } {
    const status: { [key: string]: { age: number; expired: boolean } } = {};
    const now = Date.now();
    
    this.cache.forEach((value, key) => {
      const age = now - value.timestamp;
      status[key] = {
        age: Math.round(age / 1000), // age in seconds
        expired: age > this.CACHE_DURATION
      };
    });
    
    return status;
  }
}

// Export singleton instance
export const apiService = ApiService.getInstance();
export default apiService;
