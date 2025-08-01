# Clanderyy - Smart Irrigation Management System

## 📋 Project Overview

**Clanderyy** is a comprehensive smart irrigation management system designed for Tunisian agricultural contexts. The system combines IoT sensor data, machine learning predictions, and modern mobile/web applications to provide intelligent irrigation recommendations and real-time monitoring capabilities.

### 🎯 Project Goals
- **Smart Irrigation**: AI-powered irrigation recommendations based on soil moisture predictions
- **Real-time Monitoring**: Live sensor data from multiple environmental parameters
- **Cost Optimization**: Calculate irrigation costs and environmental impact
- **User-friendly Interface**: Cross-platform mobile and web applications
- **Tunisian Context**: Tailored for Tunisian agricultural practices and pricing

---

## 🏗️ System Architecture

The project consists of four main components:

### 1. **Flask Backend API** (`flaskcode/`)
- **Technology**: Python Flask with MongoDB Atlas
- **Purpose**: Central API server handling data processing, ML predictions, and authentication
- **Key Features**:
  - RESTful API endpoints for mobile and web applications
  - JWT-based authentication system
  - LSTM machine learning model for soil moisture prediction
  - Real-time data processing from IoT sensors
  - Cost calculation and environmental impact analysis

### 2. **React Native Mobile App** (`expo-irrigation-app/`)
- **Technology**: React Native with Expo, TypeScript
- **Purpose**: Cross-platform mobile application for farmers and agricultural professionals
- **Key Features**:
  - Real-time dashboard with sensor data visualization
  - Interactive charts and gauges
  - Irrigation recommendations and alerts
  - Cost analysis and environmental impact tracking
  - User authentication and profile management

### 3. **Python Data Processing** (`PYTHON/`)
- **Technology**: Python with TensorFlow, scikit-learn, pandas
- **Purpose**: Data preprocessing, model training, and prediction generation
- **Key Features**:
  - LSTM model for time series prediction
  - Data preprocessing and feature engineering
  - MongoDB integration for data storage
  - Automated prediction pipeline

### 4. **LaTeX Documentation** (`rapport/`)
- **Technology**: LaTeX with custom styling
- **Purpose**: Academic documentation and project report
- **Content**: Complete project documentation in French

---

## 🔧 Technical Stack

### Backend Technologies
- **Python 3.8+**: Core programming language
- **Flask 2.3.3**: Web framework for API development
- **MongoDB Atlas**: Cloud database for data storage
- **TensorFlow 2.13.0**: Machine learning framework
- **scikit-learn 1.3.0**: Data preprocessing and ML utilities
- **pandas 2.1.1**: Data manipulation and analysis
- **numpy 1.24.3**: Numerical computing
- **PyJWT 2.8.0**: JWT token handling
- **bcrypt 4.0.1**: Password hashing

### Frontend Technologies
- **React Native 0.79.3**: Cross-platform mobile development
- **Expo 53.0.11**: Development platform and tools
- **TypeScript 5.1.3**: Type-safe JavaScript
- **React Native Paper 5.11.0**: Material Design components
- **React Navigation 6.1.9**: Navigation framework
- **React Native Chart Kit 6.12.0**: Chart visualization
- **Axios 1.6.0**: HTTP client for API communication

### Development Tools
- **Jest 29.7.0**: Testing framework
- **ESLint**: Code linting
- **Git**: Version control
- **LaTeX**: Documentation generation

---

## 📊 Data Flow Architecture

```
IoT Sensors → MongoDB Atlas → Flask API → Mobile/Web Apps
     ↓              ↓              ↓              ↓
Soil Moisture   Data Storage   ML Processing   User Interface
Temperature     User Auth      Predictions     Real-time Display
Humidity        Cost Calc      Irrigation Rec  Cost Analysis
```

### Sensor Data Collection
The system monitors 7 key environmental parameters:
1. **Soil Heat Flux 2**: Thermal energy transfer in soil
2. **Absolute Humidity**: Water vapor content in air
3. **Relative Humidity**: Percentage of water vapor in air
4. **Air Temperature**: Ambient air temperature
5. **Soil Temperature at 25cm**: Subsurface temperature
6. **Pluvio_Lag6**: Rainfall data with 6-period lag
7. **Volumetric Water Content at 25cm**: Soil moisture (target variable)

---

## 🚀 Key Features

### 1. **Real-time Monitoring Dashboard**
- Live sensor data visualization
- Interactive gauges for key metrics
- Historical data charts
- System status indicators

### 2. **AI-Powered Predictions**
- LSTM neural network for soil moisture forecasting
- 7-day prediction horizon
- 30-minute prediction intervals
- Confidence intervals and accuracy metrics

### 3. **Smart Irrigation Recommendations**
- Automated irrigation scheduling
- Water requirement calculations
- Cost-benefit analysis
- Environmental impact assessment

### 4. **Cost Analysis System**
- Tunisian agricultural pricing integration
- Pump efficiency calculations
- Energy consumption tracking
- CO2 emission monitoring

### 5. **User Authentication & Security**
- JWT-based authentication
- Secure password hashing
- Role-based access control
- Session management

### 6. **Cross-platform Compatibility**
- Mobile app (iOS/Android)
- Web application
- Responsive design
- Offline capability

---

## 📱 Mobile Application Features

### Dashboard Screen
- **System Overview**: Active sensors, data points, system status
- **Real-time Gauges**: Soil moisture and air temperature visualization
- **Predictions Card**: Time-based soil moisture predictions
- **Irrigation Recommendations**: Smart watering advice
- **Sensor Cards**: Individual sensor data with historical charts

### Authentication Screens
- **Login Screen**: Secure user authentication
- **Sign-up Screen**: New user registration
- **Welcome Screen**: Onboarding experience

### Analysis Screens
- **Costs Screen**: Detailed cost breakdown and analysis
- **Details Screen**: Comprehensive sensor data analysis
- **Settings Screen**: User preferences and system configuration

---

## 🔌 API Endpoints

### Authentication Endpoints
- `POST /api/register`: User registration
- `POST /api/login`: User authentication
- `POST /api/logout`: User logout
- `GET /api/user`: Get user profile

### Data Endpoints
- `GET /api/latest-data`: Real-time sensor data
- `GET /api/irrigation`: Irrigation recommendations
- `GET /api/7day-forecast`: 7-day weather forecast
- `GET /api/mobile/dashboard`: Mobile-optimized dashboard data
- `GET /api/web/analytics`: Web analytics data

### Test Endpoints
- `GET /api/test`: Public API test
- `GET /api/protected`: Protected endpoint test

---

## 🧠 Machine Learning Components

### LSTM Model Architecture
- **Input**: 25 time steps × 7 features
- **Hidden Layers**: LSTM layers with dropout
- **Output**: Soil moisture prediction
- **Training**: Historical sensor data
- **Deployment**: Real-time prediction pipeline

### Prediction Pipeline
1. **Data Collection**: Fetch latest 25 sensor readings
2. **Preprocessing**: Normalize data using MinMaxScaler
3. **Prediction**: Generate 7-period forecasts
4. **Post-processing**: Convert predictions to original scale
5. **Storage**: Save predictions to MongoDB
6. **API Delivery**: Serve predictions via REST API

### Feature Engineering
- **Temporal Features**: Time-based patterns
- **Environmental Features**: Weather and soil conditions
- **Lag Features**: Historical data patterns
- **Statistical Features**: Rolling averages and trends

---

## 💰 Cost Analysis System

### Tunisian Agricultural Context
- **Field Area**: 1000 m² (0.1 hectare)
- **Pump Power**: 5 HP submersible pump
- **Well Depth**: 100m average depth
- **Pump Efficiency**: 70%
- **Energy Cost**: Tunisian electricity rates
- **Water Cost**: Local water pricing

### Calculation Components
- **Energy Consumption**: Pump operation costs
- **Water Usage**: Volume-based calculations
- **Maintenance Costs**: Equipment upkeep
- **Environmental Impact**: CO2 emissions tracking

---

## 🔒 Security Features

### Authentication Security
- **JWT Tokens**: Secure token-based authentication
- **Password Hashing**: bcrypt encryption
- **Session Management**: Secure cookie handling
- **CORS Protection**: Cross-origin request security

### Data Security
- **Input Validation**: Comprehensive data sanitization
- **Error Handling**: Secure error responses
- **Logging**: Detailed security event logging
- **Environment Variables**: Secure configuration management

---

## 🚀 Deployment Architecture

### Development Environment
- **Local Development**: Flask development server
- **Mobile Testing**: Expo development tools
- **Database**: MongoDB Atlas cloud database
- **Version Control**: Git repository management

### Production Considerations
- **WSGI Server**: Gunicorn for production deployment
- **Reverse Proxy**: Nginx for load balancing
- **SSL/TLS**: HTTPS encryption
- **Monitoring**: Application performance monitoring
- **Backup**: Automated database backups

---

## 📈 Performance Optimization

### Backend Optimizations
- **Caching**: Redis for frequently accessed data
- **Database Indexing**: Optimized MongoDB queries
- **Async Processing**: Background task processing
- **Connection Pooling**: Efficient database connections

### Frontend Optimizations
- **React Query**: Smart data caching
- **Lazy Loading**: Component-level code splitting
- **Image Optimization**: Compressed assets
- **Bundle Optimization**: Reduced bundle size

---

## 🧪 Testing Strategy

### Backend Testing
- **Unit Tests**: Individual function testing
- **Integration Tests**: API endpoint testing
- **ML Model Tests**: Prediction accuracy validation
- **Database Tests**: Data integrity verification

### Frontend Testing
- **Component Tests**: React component testing
- **Integration Tests**: Screen-level testing
- **E2E Tests**: Complete user flow testing
- **Performance Tests**: Load and stress testing

---

## 📚 Documentation Structure

### Technical Documentation
- **API Documentation**: Endpoint specifications
- **Database Schema**: MongoDB collections and relationships
- **ML Model Documentation**: Model architecture and training
- **Deployment Guide**: Production setup instructions

### User Documentation
- **Mobile App Guide**: User interface walkthrough
- **Feature Documentation**: Detailed feature explanations
- **Troubleshooting**: Common issues and solutions
- **FAQ**: Frequently asked questions

---

## 🔄 Development Workflow

### Version Control
- **Git Flow**: Feature branch workflow
- **Commit Standards**: Conventional commit messages
- **Code Review**: Pull request review process
- **Release Management**: Semantic versioning

### CI/CD Pipeline
- **Automated Testing**: Jest and pytest integration
- **Code Quality**: ESLint and flake8 checks
- **Security Scanning**: Dependency vulnerability checks
- **Deployment**: Automated deployment to staging/production

---

## 🌍 Environmental Impact

### Sustainability Features
- **Water Conservation**: Optimized irrigation scheduling
- **Energy Efficiency**: Smart pump operation
- **CO2 Tracking**: Carbon footprint monitoring
- **Resource Optimization**: Minimal resource usage

### Tunisian Agricultural Integration
- **Local Climate**: Tunisian weather patterns
- **Crop Types**: Regional crop considerations
- **Water Resources**: Local water availability
- **Economic Factors**: Tunisian agricultural economics

---

## 🎯 Future Enhancements

### Planned Features
- **IoT Integration**: Direct sensor connectivity
- **Weather API**: Real-time weather data integration
- **Advanced Analytics**: Machine learning model improvements
- **Multi-language Support**: Arabic and French localization
- **Offline Mode**: Enhanced offline functionality

### Scalability Improvements
- **Microservices Architecture**: Service decomposition
- **Containerization**: Docker deployment
- **Cloud Migration**: AWS/Azure integration
- **Real-time Streaming**: WebSocket implementation

---

## 📞 Support and Maintenance

### Technical Support
- **Documentation**: Comprehensive guides and tutorials
- **Community**: Developer community and forums
- **Updates**: Regular security and feature updates
- **Training**: User and developer training programs

### Maintenance Schedule
- **Weekly**: Security updates and bug fixes
- **Monthly**: Feature updates and improvements
- **Quarterly**: Major version releases
- **Annually**: Architecture review and optimization

---

## 📄 License and Legal

### Open Source License
- **MIT License**: Permissive open source license
- **Contributor Guidelines**: Development contribution standards
- **Code of Conduct**: Community behavior standards
- **Privacy Policy**: Data protection and privacy

### Compliance
- **GDPR Compliance**: European data protection
- **Agricultural Standards**: Tunisian agricultural regulations
- **Environmental Regulations**: Local environmental compliance
- **Security Standards**: Industry security best practices

---

## 🤝 Contributing

### Development Guidelines
- **Code Standards**: ESLint and PEP8 compliance
- **Testing Requirements**: Minimum 80% test coverage
- **Documentation**: Comprehensive code documentation
- **Review Process**: Mandatory code review

### Community Guidelines
- **Respectful Communication**: Professional interaction standards
- **Inclusive Environment**: Welcoming diverse contributors
- **Knowledge Sharing**: Regular knowledge transfer sessions
- **Mentorship**: Experienced developer guidance

---

*This documentation provides a comprehensive overview of the Clanderyy Smart Irrigation Management System. For detailed technical specifications, please refer to the individual component documentation and source code.* 