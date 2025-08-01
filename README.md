# 🌱 Clanderyy - Smart Irrigation Management System

[![Python](https://img.shields.io/badge/Python-3.8+-blue.svg)](https://www.python.org/)
[![React Native](https://img.shields.io/badge/React%20Native-0.79.3-blue.svg)](https://reactnative.dev/)
[![Flask](https://img.shields.io/badge/Flask-2.3.3-green.svg)](https://flask.palletsprojects.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-green.svg)](https://www.mongodb.com/atlas)
[![TensorFlow](https://img.shields.io/badge/TensorFlow-2.13.0-orange.svg)](https://tensorflow.org/)
[![License](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

A comprehensive smart irrigation management system designed for Tunisian agricultural contexts, combining IoT sensor data, machine learning predictions, and modern mobile/web applications.

## 🚀 Quick Start

### Prerequisites
- Python 3.8+
- Node.js 16+
- MongoDB Atlas account
- Expo CLI

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/clanderyy-irrigation.git
   cd clanderyy-irrigation
   ```

2. **Set up the Flask Backend**
   ```bash
   cd flaskcode
   pip install -r requirements.txt
   # Configure your .env file with MongoDB credentials
   python app.py
   ```

3. **Set up the Mobile App**
   ```bash
   cd expo-irrigation-app
   npm install
   npm start
   ```

## 📁 Project Structure

```
clanderyy-irrigation/
├── flaskcode/                 # Flask Backend API
│   ├── app.py                # Main Flask application
│   ├── requirements.txt      # Python dependencies
│   ├── README.md            # Backend documentation
│   └── static/              # Static files
├── expo-irrigation-app/      # React Native Mobile App
│   ├── App.tsx              # Main app component
│   ├── package.json         # Node.js dependencies
│   ├── README.md            # Mobile app documentation
│   └── src/                 # Source code
├── PYTHON/                   # Data Processing & ML
│   ├── REDERLASTVERSIO.PY   # Main ML prediction script
│   └── *.py                 # Data processing scripts
├── rapport/                  # LaTeX Documentation
│   ├── main.tex            # Main LaTeX document
│   └── Figures/            # Documentation images
├── PROJECT_DOCUMENTATION.md # Comprehensive project docs
└── README.md               # This file
```

## 🎯 Key Features

- **🤖 AI-Powered Predictions**: LSTM neural network for soil moisture forecasting
- **📱 Cross-Platform Mobile App**: React Native app for iOS and Android
- **🌐 Real-time Dashboard**: Live sensor data visualization
- **💰 Cost Analysis**: Tunisian agricultural pricing integration
- **🔒 Secure Authentication**: JWT-based user authentication
- **📊 Environmental Impact**: CO2 emission tracking
- **🌍 Tunisian Context**: Tailored for local agricultural practices

## 🔧 Technology Stack

### Backend
- **Python Flask**: Web framework for API development
- **MongoDB Atlas**: Cloud database for data storage
- **TensorFlow**: Machine learning framework
- **scikit-learn**: Data preprocessing and ML utilities

### Frontend
- **React Native**: Cross-platform mobile development
- **Expo**: Development platform and tools
- **TypeScript**: Type-safe JavaScript
- **React Native Paper**: Material Design components

## 📊 System Architecture

```
IoT Sensors → MongoDB Atlas → Flask API → Mobile/Web Apps
     ↓              ↓              ↓              ↓
Soil Moisture   Data Storage   ML Processing   User Interface
Temperature     User Auth      Predictions     Real-time Display
Humidity        Cost Calc      Irrigation Rec  Cost Analysis
```

## 🚀 Getting Started

### Backend Setup

1. **Install Python dependencies**
   ```bash
   cd flaskcode
   pip install -r requirements.txt
   ```

2. **Configure environment variables**
   Create a `.env` file in the `flaskcode` directory:
   ```env
   MONGO_URI=mongodb+srv://your-username:your-password@your-cluster.mongodb.net/
   DB_NAME=your-database-name
   SECRET_KEY=your-super-secret-key
   ```

3. **Start the Flask server**
   ```bash
   python app.py
   ```

### Mobile App Setup

1. **Install Node.js dependencies**
   ```bash
   cd expo-irrigation-app
   npm install
   ```

2. **Configure API endpoint**
   Update `src/config/apiConfig.ts` with your backend URL:
   ```typescript
   export const API_URL = 'http://your-backend-url:5000';
   ```

3. **Start the development server**
   ```bash
   npm start
   ```

## 📱 Mobile App Features

- **Dashboard**: Real-time sensor data and system overview
- **Authentication**: Secure login and registration
- **Cost Analysis**: Detailed cost breakdown and environmental impact
- **Predictions**: AI-powered irrigation recommendations
- **Settings**: User preferences and system configuration

## 🔌 API Endpoints

### Authentication
- `POST /api/register`: User registration
- `POST /api/login`: User authentication
- `POST /api/logout`: User logout

### Data
- `GET /api/latest-data`: Real-time sensor data
- `GET /api/irrigation`: Irrigation recommendations
- `GET /api/7day-forecast`: 7-day weather forecast
- `GET /api/mobile/dashboard`: Mobile-optimized dashboard data

## 🧠 Machine Learning

The system uses an LSTM neural network for soil moisture prediction:

- **Input**: 25 time steps × 7 environmental features
- **Output**: 7-day soil moisture forecast
- **Features**: Soil temperature, air temperature, humidity, rainfall, etc.
- **Accuracy**: Real-time predictions with confidence intervals

## 💰 Cost Analysis

Integrated Tunisian agricultural pricing:
- **Field Area**: 1000 m² (0.1 hectare)
- **Pump Power**: 5 HP submersible pump
- **Energy Cost**: Tunisian electricity rates
- **Environmental Impact**: CO2 emission tracking

## 🔒 Security Features

- **JWT Authentication**: Secure token-based authentication
- **Password Hashing**: bcrypt encryption
- **Input Validation**: Comprehensive data sanitization
- **CORS Protection**: Cross-origin request security

## 📚 Documentation

- **[Project Documentation](PROJECT_DOCUMENTATION.md)**: Comprehensive technical documentation
- **[Backend README](flaskcode/README.md)**: Flask API documentation
- **[Mobile App README](expo-irrigation-app/README.md)**: React Native app documentation
- **[LaTeX Report](rapport/main.tex)**: Academic project report

## 🧪 Testing

### Backend Testing
```bash
cd flaskcode
python -m pytest tests/
```

### Mobile App Testing
```bash
cd expo-irrigation-app
npm test
```

## 🚀 Deployment

### Backend Deployment
```bash
cd flaskcode
gunicorn -w 4 -b 0.0.0.0:5000 app:app
```

### Mobile App Deployment
```bash
cd expo-irrigation-app
expo build:android
expo build:ios
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 📞 Support

- **Documentation**: [Project Documentation](PROJECT_DOCUMENTATION.md)
- **Issues**: [GitHub Issues](https://github.com/yourusername/clanderyy-irrigation/issues)
- **Email**: support@clanderyy.com

## 🙏 Acknowledgments

- **Tunisian Agricultural Research Institute**: For agricultural expertise
- **MongoDB Atlas**: For cloud database services
- **Expo**: For React Native development platform
- **TensorFlow**: For machine learning framework

---

**Clanderyy** - Intelligent Irrigation Management System  
Built with ❤️ for Tunisian agriculture 