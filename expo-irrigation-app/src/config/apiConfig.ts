// API configuration
// Update this URL to match your Flask backend URL
// For local development with Expo Go, use your computer's IP address
// For example: 'http://192.168.1.100:5000'
// For production, use your deployed backend URL
// For ngrok tunneling: the ngrok URL (e.g., 'https://a1b2c3d4.ngrok.io')

// Local development
export const LOCAL_API_URL = 'http://127.0.0.1:5000';

// Production or deployed backend
export const PRODUCTION_API_URL = 'https://your-production-backend.com';

// Ngrok tunnel for testing
export const NGROK_API_URL = 'https://f52a-197-15-26-119.ngrok-free.app';

// Set this to the API URL you want to use
// For local development with Expo Go on a physical device, use your computer's IP address
// The IP address should match your computer's current IP on the local network
// Make sure your mobile device is on the same network as your computer
// Updated to current server IP address (from Flask server logs)
export const API_URL = 'http://192.168.1.8:5002';

// Export a function to get the API URL with a specific endpoint
export const getApiUrl = (endpoint: string): string => {
  // Make sure endpoint starts with a slash
  const formattedEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
  return `${API_URL}${formattedEndpoint}`;
};

