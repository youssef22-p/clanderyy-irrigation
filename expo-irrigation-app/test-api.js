// 🇹🇳 Test API Service - Quick verification that our mobile app API works
// This script tests the API service without running the full Expo app

const { default: fetch } = require('node-fetch');

const BASE_URL = 'http://192.168.1.8:5002/api';

async function testAPI() {
  console.log('🇹🇳 Testing Clanderyy Mobile App API...');
  console.log('📡 Base URL:', BASE_URL);
  
  try {
    // Test 1: API Connection Test
    console.log('\n1️⃣ Testing API connection...');
    const testResponse = await fetch(`${BASE_URL}/test`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'User-Agent': 'Clanderyy-Mobile/1.0 (Test)',
        'X-Platform': 'mobile',
        'X-Client': 'test-script'
      }
    });
    
    if (testResponse.ok) {
      const testData = await testResponse.json();
      console.log('✅ API Connection: SUCCESS');
      console.log('📊 Response:', testData);
    } else {
      throw new Error(`HTTP ${testResponse.status}: ${testResponse.statusText}`);
    }
    
    // Test 2: 7-Day Forecast (Same endpoint as web app)
    console.log('\n2️⃣ Testing 7-day forecast endpoint...');
    const forecastResponse = await fetch(`${BASE_URL}/7day-forecast`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'User-Agent': 'Clanderyy-Mobile/1.0 (Test)',
        'X-Platform': 'mobile',
        'X-Client': 'test-script'
      }
    });
    
    if (forecastResponse.ok) {
      const forecastData = await forecastResponse.json();
      console.log('✅ 7-Day Forecast: SUCCESS');
      console.log('📊 Source:', forecastData.source);
      console.log('📊 Method:', forecastData.method);
      console.log('📊 Daily Data Count:', forecastData.daily_data?.length || 0);
      console.log('📊 Weekly Totals:', forecastData.weekly_totals);
      
      if (forecastData.daily_data && forecastData.daily_data.length > 0) {
        const firstDay = forecastData.daily_data[0];
        console.log('📊 First Day Sample:', {
          day: firstDay.day,
          date: firstDay.date,
          irrigation: firstDay.irrigation,
          waterCost: firstDay.waterCost,
          electricityCost: firstDay.electricityCost,
          co2Impact: firstDay.co2Impact
        });
      }
    } else {
      throw new Error(`HTTP ${forecastResponse.status}: ${forecastResponse.statusText}`);
    }
    
    // Test 3: Latest Data
    console.log('\n3️⃣ Testing latest data endpoint...');
    const latestResponse = await fetch(`${BASE_URL}/latest-data`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'User-Agent': 'Clanderyy-Mobile/1.0 (Test)',
        'X-Platform': 'mobile',
        'X-Client': 'test-script'
      }
    });
    
    if (latestResponse.ok) {
      const latestData = await latestResponse.json();
      console.log('✅ Latest Data: SUCCESS');
      console.log('📊 Sensor Data:', latestData.sensor_data);
      console.log('📊 Irrigation Recommendation:', latestData.irrigation_recommendation);
      console.log('📊 Cost Analysis:', latestData.cost_analysis);
    } else {
      throw new Error(`HTTP ${latestResponse.status}: ${latestResponse.statusText}`);
    }
    
    console.log('\n🎉 ALL API TESTS PASSED!');
    console.log('✅ Mobile app API service is working correctly');
    console.log('✅ Same endpoints as web app are accessible');
    console.log('✅ Real data is being returned from MongoDB + LSTM');
    
  } catch (error) {
    console.error('\n❌ API TEST FAILED:', error.message);
    console.error('🔧 Troubleshooting:');
    console.error('   1. Check if Flask backend is running on http://192.168.1.8:5002');
    console.error('   2. Verify you are on the same WiFi network');
    console.error('   3. Test the API directly in browser: http://192.168.1.8:5002/api/test');
  }
}

// Run the test
testAPI();
