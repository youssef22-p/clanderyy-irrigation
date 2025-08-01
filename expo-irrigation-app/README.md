# Clanderyy - Smart Irrigation Dashboard

A comprehensive React Native application for smart irrigation management, featuring real-time sensor monitoring, predictive analytics, and intelligent irrigation recommendations.

## 🌱 Features

### Dashboard Overview
- **Clanderyy Branding**: Professional green-themed interface with distinctive branding
- **Real-time Monitoring**: Live sensor data from soil moisture, temperature, and humidity sensors
- **System Overview**: Quick stats showing active sensors, data points, system status, and predictions
- **Interactive Gauges**: Visual representation of key metrics (soil moisture, air temperature)
- **Sensor Cards**: Detailed view of all sensor readings with historical charts
- **Predictive Analytics**: AI-powered soil moisture predictions for optimal irrigation timing
- **Irrigation Recommendations**: Smart recommendations based on current conditions and field capacity

### Technical Features
- **React Native with Expo**: Cross-platform mobile application
- **TypeScript**: Type-safe development
- **React Native Paper**: Material Design components
- **Chart Visualization**: Interactive charts using react-native-chart-kit
- **Real-time Data**: Live updates with pull-to-refresh functionality
- **Responsive Design**: Optimized for various screen sizes

## 🚀 Getting Started

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn
- Expo CLI
- React Native development environment

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd expo-irrigation-app
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure API endpoint**
   Update `src/config/apiConfig.ts` with your backend URL:
   ```typescript
   export const API_URL = 'http://your-backend-url:5000';
   ```

4. **Start the development server**
   ```bash
   npm start
   ```

5. **Run on device/simulator**
   ```bash
   npm run android  # For Android
   npm run ios      # For iOS
   npm run web      # For web browser
   ```

## 🧪 Testing

### Running Tests

The application includes comprehensive testing for all components and functionality:

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:coverage

# Run tests for CI/CD
npm run test:ci
```

### Test Coverage

- **Unit Tests**: Individual component testing
- **Integration Tests**: API connectivity and data flow
- **Dashboard Tests**: Complete dashboard functionality
- **Error Handling**: Graceful error handling and fallbacks

### System Testing

Run the complete system test suite:

```bash
# Test entire system (backend + frontend)
node scripts/test-system.js

# Test only API endpoints
node scripts/test-system.js --api-only

# Test only frontend components
node scripts/test-system.js --frontend-only
```

## 📱 Dashboard Components

### Header Section
- **Clanderyy Branding**: Prominent brand display with green color scheme
- **Last Updated**: Timestamp of the most recent data refresh

### System Overview Card
- **Active Sensors**: Number of operational sensors
- **Data Points**: Total data points collected
- **System Status**: Real-time system health indicator
- **Predictions**: Number of available predictions

### Gauge Section
- **Soil Moisture Gauge**: Visual representation of current soil moisture levels
- **Air Temperature Gauge**: Current air temperature display

### Predictions Card
- **Time-based Predictions**: Soil moisture predictions for 30, 60, 90+ minutes
- **Recommendation Engine**: Intelligent irrigation suggestions based on predictions

### Irrigation Recommendation
- **Water Requirements**: Precise irrigation amounts in millimeters
- **Soil Analysis**: Current moisture vs. field capacity comparison
- **Smart Recommendations**: Context-aware irrigation advice

### Sensor Cards
Individual cards for each sensor type:
- Soil Moisture
- Air Temperature
- Soil Temperature
- Soil Heat Flux
- Absolute Humidity
- Relative Humidity

Each card includes:
- Current reading
- Historical chart
- Navigation to detailed view

## 🎨 Theming

The application uses a custom theme with Clanderyy's signature green color palette:

```typescript
colors: {
  primary: '#009245',        // Clanderyy green
  primaryDark: '#006B33',    // Darker green
  secondary: '#2196F3',      // Blue for water elements
  success: '#009245',        // Success states
  // ... additional colors
}
```

## 🔧 Configuration

### API Configuration
Update `src/config/apiConfig.ts`:
```typescript
export const API_URL = 'http://your-backend-url:5000';
```

### Theme Customization
Modify `src/theme.ts` to adjust colors, spacing, and typography.

## 📊 Data Flow

1. **Data Collection**: Backend collects sensor data from IoT devices
2. **API Endpoints**: RESTful API provides data to mobile app
3. **Real-time Updates**: Dashboard refreshes data automatically
4. **Predictive Analytics**: ML models generate irrigation predictions
5. **User Interface**: Clean, intuitive display of all information

## 🛠️ Development

### Project Structure
```
src/
├── components/          # Reusable UI components
├── screens/            # Screen components
├── api/               # API service functions
├── config/            # Configuration files
├── theme.ts           # Theme configuration
└── types/             # TypeScript type definitions

__tests__/
├── DashboardScreen.test.tsx    # Dashboard component tests
└── integration/               # Integration tests
```

### Adding New Features

1. Create component in `src/components/`
2. Add screen to `src/screens/`
3. Update navigation if needed
4. Add tests in `__tests__/`
5. Update documentation

## 🚨 Troubleshooting

### Common Issues

1. **API Connection Failed**
   - Check backend server is running
   - Verify API_URL in config
   - Ensure network connectivity

2. **Tests Failing**
   - Run `npm install` to ensure dependencies
   - Check Jest configuration
   - Verify mock implementations

3. **Build Issues**
   - Clear Metro cache: `npx react-native start --reset-cache`
   - Clean install: `rm -rf node_modules && npm install`

## 📈 Performance

- **Optimized Rendering**: Efficient component updates
- **Data Caching**: Smart caching of API responses
- **Image Optimization**: Optimized assets for fast loading
- **Bundle Size**: Minimized bundle size for quick startup

## 🔒 Security

- **API Authentication**: Secure token-based authentication
- **Data Validation**: Input validation and sanitization
- **Error Handling**: Secure error messages without sensitive data

## 📝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new functionality
5. Ensure all tests pass
6. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🤝 Support

For support and questions:
- Create an issue in the repository
- Contact the development team
- Check the documentation

---

**Clanderyy** - Intelligent Irrigation Management System
Built with ❤️ using React Native and TypeScript
