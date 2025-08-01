// 🇹🇳 networkDiagnostics.ts - Network Diagnostic Tools for Clanderyy Mobile App
// This utility provides comprehensive network diagnostics to help troubleshoot connection issues
// Features: IP validation, connectivity testing, detailed error reporting

import { API_URL } from '../config/apiConfig';
import { testNetworkConnectivity } from '../api/authService';

// ===== NETWORK DIAGNOSTIC FUNCTIONS =====

// Extract IP address and port from API URL
export const parseApiUrl = (url: string) => {
  try {
    const urlObj = new URL(url);
    return {
      protocol: urlObj.protocol,
      hostname: urlObj.hostname,
      port: urlObj.port || (urlObj.protocol === 'https:' ? '443' : '80'),
      isValid: true
    };
  } catch (error) {
    return {
      protocol: '',
      hostname: '',
      port: '',
      isValid: false,
      error: error instanceof Error ? error.message : 'Invalid URL'
    };
  }
};

// Validate if IP address format is correct
export const isValidIpAddress = (ip: string): boolean => {
  const ipRegex = /^(?:(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.){3}(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$/;
  return ipRegex.test(ip);
};

// Check if port is in valid range
export const isValidPort = (port: string): boolean => {
  const portNum = parseInt(port, 10);
  return !isNaN(portNum) && portNum >= 1 && portNum <= 65535;
};

// Comprehensive network diagnostics
export const runNetworkDiagnostics = async (): Promise<{
  success: boolean;
  diagnostics: any;
  recommendations: string[];
}> => {
  console.log('🔍 Running comprehensive network diagnostics...');
  
  const diagnostics: any = {
    timestamp: new Date().toISOString(),
    apiUrl: API_URL,
    urlParsing: {},
    connectivity: {},
    recommendations: []
  };

  const recommendations: string[] = [];

  try {
    // Step 1: Parse and validate API URL
    console.log('🔍 Step 1: Parsing API URL...');
    const urlInfo = parseApiUrl(API_URL);
    diagnostics.urlParsing = urlInfo;

    if (!urlInfo.isValid) {
      recommendations.push('❌ API URL is invalid. Check expo-irrigation-app/src/config/apiConfig.ts');
      return { success: false, diagnostics, recommendations };
    }

    // Step 2: Validate IP address format
    console.log('🔍 Step 2: Validating IP address format...');
    const isValidIp = isValidIpAddress(urlInfo.hostname);
    diagnostics.ipValidation = {
      hostname: urlInfo.hostname,
      isValidFormat: isValidIp
    };

    if (!isValidIp) {
      recommendations.push(`❌ IP address format is invalid: ${urlInfo.hostname}`);
      recommendations.push('✅ Expected format: 192.168.1.8 (from Flask server logs)');
    }

    // Step 3: Validate port
    console.log('🔍 Step 3: Validating port...');
    const isValidPortNum = isValidPort(urlInfo.port);
    diagnostics.portValidation = {
      port: urlInfo.port,
      isValid: isValidPortNum
    };

    if (!isValidPortNum) {
      recommendations.push(`❌ Port is invalid: ${urlInfo.port}`);
      recommendations.push('✅ Expected port: 5002 (Flask server port)');
    }

    // Step 4: Test network connectivity
    console.log('🔍 Step 4: Testing network connectivity...');
    const connectivityResult = await testNetworkConnectivity();
    diagnostics.connectivity = connectivityResult;

    if (!connectivityResult.success) {
      recommendations.push('❌ Network connectivity failed');
      recommendations.push('✅ Check if Flask server is running: python app.py');
      recommendations.push('✅ Check if device is on same network as computer');
      recommendations.push('✅ Try accessing in browser: http://192.168.1.8:5002/api/test');
      
      // Specific recommendations based on error
      if (connectivityResult.details.includes('timeout')) {
        recommendations.push('⚠️ Connection timeout - server may be slow or firewall blocking');
      } else if (connectivityResult.details.includes('refused')) {
        recommendations.push('⚠️ Connection refused - server not running or wrong port');
      } else if (connectivityResult.details.includes('Network Error')) {
        recommendations.push('⚠️ Network error - check WiFi connection and network settings');
      }
    }

    // Step 5: Generate final recommendations
    if (connectivityResult.success && isValidIp && isValidPortNum) {
      recommendations.push('✅ All network diagnostics passed!');
      recommendations.push('✅ Flask backend is reachable and responding');
      return { success: true, diagnostics, recommendations };
    } else {
      recommendations.push('🔧 Network issues detected - see recommendations above');
      return { success: false, diagnostics, recommendations };
    }

  } catch (error) {
    console.error('❌ Network diagnostics failed:', error);
    diagnostics.error = error instanceof Error ? error.message : 'Unknown error';
    recommendations.push('❌ Network diagnostics failed with error');
    recommendations.push('✅ Check console logs for detailed error information');
    return { success: false, diagnostics, recommendations };
  }
};

// Quick connectivity check with user-friendly message
export const quickConnectivityCheck = async (): Promise<{
  isConnected: boolean;
  message: string;
  details?: string;
}> => {
  try {
    console.log('🔄 Quick connectivity check...');
    const result = await testNetworkConnectivity();
    
    if (result.success) {
      return {
        isConnected: true,
        message: '🇹🇳 Connected to Clanderyy backend successfully!',
        details: result.details
      };
    } else {
      return {
        isConnected: false,
        message: '🇹🇳 Cannot connect to Clanderyy backend',
        details: result.details
      };
    }
  } catch (error) {
    return {
      isConnected: false,
      message: '🇹🇳 Network connectivity check failed',
      details: error instanceof Error ? error.message : 'Unknown error'
    };
  }
};

// Get current network configuration summary
export const getNetworkConfig = () => {
  const urlInfo = parseApiUrl(API_URL);
  
  return {
    apiUrl: API_URL,
    expectedUrl: 'http://192.168.1.8:5002',
    isCorrectUrl: API_URL === 'http://192.168.1.8:5002',
    parsedUrl: urlInfo,
    configFile: 'expo-irrigation-app/src/config/apiConfig.ts',
    flaskServerExpected: '192.168.1.8:5002',
    troubleshootingSteps: [
      '1. Check if Flask server is running: python app.py',
      '2. Verify server IP in terminal logs: look for "Running on http://192.168.1.8:5002"',
      '3. Update API_URL in expo-irrigation-app/src/config/apiConfig.ts if IP changed',
      '4. Ensure mobile device is on same WiFi network as computer',
      '5. Test API in browser: http://192.168.1.8:5002/api/test'
    ]
  };
};

// Export all diagnostic functions
export default {
  runNetworkDiagnostics,
  quickConnectivityCheck,
  getNetworkConfig,
  parseApiUrl,
  isValidIpAddress,
  isValidPort
};
