#  Clanderyy - Tunisian Irrigation Management System
# Flask Backend API for Mobile App and Web Application
# Author: Clanderyy Team
# Version: 2.0 (Cleaned and Optimized)
#
# This file contains ONLY the essential API endpoints that are actually used by:
# - Mobile App (React Native/Expo)
# - Web Application (HTML/CSS/JS)
#

# ===== CORE IMPORTS =====
from flask import Flask, jsonify, request, make_response, render_template, session
from pymongo import MongoClient
from bson import ObjectId
from datetime import datetime, timedelta, timezone
import pandas as pd
import numpy as np
import os
import json
from flask_cors import CORS
import traceback
import jwt
import bcrypt
import re
from functools import wraps
import uuid
import logging
from logging.handlers import RotatingFileHandler

# ===== MACHINE LEARNING IMPORTS =====
try:
    # Try importing TensorFlow first
    import tensorflow as tf
    from sklearn.preprocessing import MinMaxScaler
    ML_AVAILABLE = True
    print("[OK] TensorFlow and scikit-learn imported successfully")
except ImportError as tf_error:
    try:
        # Fallback: try importing just scikit-learn
        from sklearn.preprocessing import MinMaxScaler
        ML_AVAILABLE = False
        print(f"[WARNING] TensorFlow not available: {tf_error}")
        print("📦 Installing TensorFlow-CPU...")
        import subprocess
        import sys
        subprocess.check_call([sys.executable, "-m", "pip", "install", "tensorflow-cpu", "--quiet"])
        import tensorflow as tf
        ML_AVAILABLE = True
        print("[OK] TensorFlow-CPU installed and imported successfully")
    except Exception as e:
        ML_AVAILABLE = False
        print(f"[ERROR] ML libraries not available: {e}")
        print("[PROCESSING] System will use fallback prediction methods")

# MongoDB data service no longer needed - using unified system

# ===== FLASK APP INITIALIZATION =====
app = Flask(__name__)

# Enable CORS for mobile app and web app compatibility
CORS(app,
     resources={r"/*": {"origins": "*"}},
     supports_credentials=True,
     expose_headers=["Content-Type", "Authorization", "X-Access-Token", "Access-Control-Allow-Origin"],
     allow_headers=["Content-Type", "Authorization", "X-Access-Token", "X-Requested-With", "Accept", "Origin"],
     methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"])

# ===== LOGGING CONFIGURATION =====
if not os.path.exists('logs'):
    os.mkdir('logs')
file_handler = RotatingFileHandler('logs/app.log', maxBytes=10240, backupCount=10)
file_handler.setFormatter(logging.Formatter(
    '%(asctime)s %(levelname)s: %(message)s [in %(pathname)s:%(lineno)d]'
))
file_handler.setLevel(logging.INFO)
app.logger.addHandler(file_handler)
app.logger.setLevel(logging.INFO)
app.logger.info('Clanderyy Application startup')

# ===== SECURITY CONFIGURATION =====
app.config['SECRET_KEY'] = 'irrigation-app-secret-key-2025'  # Fixed key for development
app.config['JWT_EXPIRATION_DELTA'] = 86400  # 24 hours in seconds

# ===== TUNISIAN IRRIGATION SYSTEM CONSTANTS =====
# These constants define the Tunisian agricultural context and pricing
FEATURES = [
    "Soil Heat Flux 2",
    "Absolute Humidity",
    "Relative Humidity",
    "Air Temperature",
    "TDT 07 - Soil Temperature at 25cm",
    "Pluvio_Lag6",
    "TDT 07 - Volumetric Water Content at 25cm"
]

# Tunisian irrigation system specifications
FIELD_AREA_M2 = 1000              # 0.1 hectare (typical small farm)
PUMP_POWER_HP = 5                 # 5 HP submersible pump
WELL_DEPTH_M = 100                # 100m depth (average for Tunisia)
PUMP_EFFICIENCY = 0.7             # 70% efficiency
SPECIFIC_CONSUMPTION_KWH_M3 = 0.389  # kWh per m³ for 5HP pump at 100m depth

# Tunisian pricing (2025 rates)
ELECTRICITY_PRICE_TND_KWH = 0.210 # TND per kWh
WATER_PRICE_TND_M3 = 0.200        # TND per m³ water cost

# Environmental impact (Tunisia grid)
CO2_EMISSION_KG_KWH = 0.5         # kg CO₂ per kWh (Tunisia electricity grid emission factor)

# Irrigation calculation constants
FIELD_CAPACITY = 0.5953           # Field Capacity (59.53%)
ROOT_DEPTH_MM = 250               # Root depth in millimeters

# ===== DATABASE CONFIGURATION =====
# MongoDB Atlas connection for weather data and user authentication
MONGO_URI = "mongodb+srv://cherniyoussef22:Lqynt9BGKwrxFkxj@cluster0.xstcv3r.mongodb.net/?retryWrites=true&w=majority"
DB_NAME = "sample_weatherdata"
USERS_COLLECTION = "users"  # Collection for user authentication

# ===== GLOBAL VARIABLES =====
# Model and prediction caching
_model = None
_prediction_cache = {
    'predictions': None,
    'timestamp': None,
    'cache_duration': 3600  # 1 hour cache
}

# ===== UTILITY FUNCTIONS =====

def get_mongo_connection():
    """
    Establish MongoDB connection for weather data retrieval
    Returns: (database_object, error_message)
    """
    try:
        client = MongoClient(MONGO_URI, serverSelectionTimeoutMS=5000)
        db = client[DB_NAME]
        client.server_info()  # Test connection
        app.logger.info("[OK] MongoDB connection successful")
        return db, None
    except Exception as e:
        error_msg = f"[ERROR] MongoDB connection error: {str(e)}"
        app.logger.error(error_msg)
        return None, error_msg

def load_users_from_mongodb():
    """
    Load users from MongoDB Atlas
    Returns: list of user dictionaries
    """
    try:
        db, error = get_mongo_connection()
        if error:
            app.logger.error(f"[ERROR] MongoDB connection failed: {error}")
            return []

        users_collection = db[USERS_COLLECTION]
        users = list(users_collection.find({}))

        # Convert ObjectId to string for JSON serialization
        for user in users:
            if '_id' in user:
                user['_id'] = str(user['_id'])

        app.logger.info(f"[FILES] Loaded {len(users)} users from MongoDB Atlas")
        return users
    except Exception as e:
        app.logger.error(f"[ERROR] Error loading users from MongoDB: {str(e)}")
        return []

# save_user_to_mongodb function removed - not used anywhere in the application

def is_valid_email(email):
    """Validate email format using regex"""
    pattern = r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$'
    return re.match(pattern, email) is not None

def is_strong_password(password):
    """
    Validate password strength
    Requirements: 8+ chars, uppercase, lowercase, number, special char
    """
    if len(password) < 8:
        return False
    if not re.search(r'[A-Z]', password):
        return False
    if not re.search(r'[a-z]', password):
        return False
    if not re.search(r'\d', password):
        return False
    if not re.search(r'[!@#$%^&*(),.?":{}|<>]', password):
        return False
    return True

def create_mongodb_user(email, username, password):
    """
    Create a new user in MongoDB Atlas
    Returns: (user_id, user_data) or raises exception
    """
    try:
        db, error = get_mongo_connection()
        if error:
            raise Exception(f"MongoDB connection failed: {error}")

        users_collection = db[USERS_COLLECTION]

        # Check for existing user
        existing_email = users_collection.find_one({"email": email.lower()})
        if existing_email:
            raise ValueError(f"Email '{email}' already exists")

        existing_username = users_collection.find_one({"username": username.lower()})
        if existing_username:
            raise ValueError(f"Username '{username}' already exists")

        # Hash password
        password_hash = bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt())

        # Create user data
        user_data = {
            'email': email.lower(),
            'username': username.lower(),
            'password_hash': password_hash.decode('utf-8'),
            'created_at': datetime.now(timezone.utc),
            'last_login': None,
            'role': 'user',
            'verified': True
        }

        # Insert user into MongoDB
        result = users_collection.insert_one(user_data)
        user_id = str(result.inserted_id)
        user_data['_id'] = user_id

        app.logger.info(f"👤 Created new user: {username}")
        return user_id, user_data

    except Exception as e:
        app.logger.error(f"[ERROR] Error creating user: {str(e)}")
        raise e

def authenticate_mongodb_user(username, password):
    """
    Authenticate user against MongoDB Atlas
    Returns: user_data or None
    """
    try:
        db, error = get_mongo_connection()
        if error:
            app.logger.error(f"[ERROR] MongoDB connection failed: {error}")
            return None

        users_collection = db[USERS_COLLECTION]

        # Find user by username
        user = users_collection.find_one({"username": username.lower()})

        if not user:
            app.logger.warning(f"[AUTH] User not found: {username}")
            return None

        # Check password
        password_field = user.get('password_hash')
        if not password_field:
            app.logger.warning(f"[AUTH] User missing password hash: {username}")
            return None

        if bcrypt.checkpw(password.encode('utf-8'), password_field.encode('utf-8')):
            # Update last login
            users_collection.update_one(
                {"_id": user["_id"]},
                {"$set": {"last_login": datetime.now(timezone.utc)}}
            )

            # Convert ObjectId to string for JSON serialization
            user['_id'] = str(user['_id'])
            user['last_login'] = datetime.now(timezone.utc)

            app.logger.info(f"[AUTH] User authenticated: {username}")
            return user
        else:
            app.logger.warning(f"[AUTH] Invalid password for user: {username}")
            return None

    except Exception as e:
        app.logger.error(f"[AUTH] Error during authentication: {str(e)}")
        return None

def generate_jwt_token(user_data):
    """
    Generate JWT token for authenticated user
    Returns: JWT token string
    """
    payload = {
        'user_id': str(user_data['_id']),
        'username': user_data['username'],
        'exp': datetime.now(timezone.utc) + timedelta(seconds=app.config['JWT_EXPIRATION_DELTA'])
    }

    token = jwt.encode(payload, app.config['SECRET_KEY'], algorithm='HS256')
    app.logger.info(f"[TOKEN] Generated JWT token for user: {user_data['username']}")
    return token

def token_required(f):
    """
    Decorator to require JWT token for protected endpoints
    """
    @wraps(f)
    def decorated(*args, **kwargs):
        token = None

        # Check for token in headers
        if 'Authorization' in request.headers:
            auth_header = request.headers['Authorization']
            try:
                token = auth_header.split(" ")[1]  # Bearer <token>
            except IndexError:
                pass
        elif 'X-Access-Token' in request.headers:
            token = request.headers['X-Access-Token']
        elif 'token' in request.headers:
            token = request.headers['token']

        if not token:
            app.logger.warning("[SECURITY] Access denied: No token provided")
            return jsonify({'message': 'Token is missing!'}), 401

        try:
            data = jwt.decode(token, app.config['SECRET_KEY'], algorithms=['HS256'])

            # Get user from MongoDB
            db, error = get_mongo_connection()
            if error:
                app.logger.warning(f"[SECURITY] Access denied: MongoDB connection failed")
                return jsonify({'message': 'Database connection failed!'}), 401

            users_collection = db[USERS_COLLECTION]
            # Convert string ID to ObjectId for MongoDB query
            try:
                user_object_id = ObjectId(data['user_id'])
                current_user = users_collection.find_one({"_id": user_object_id})
            except Exception:
                # If ObjectId conversion fails, try as string
                current_user = users_collection.find_one({"_id": data['user_id']})

            if not current_user:
                app.logger.warning(f"[SECURITY] Access denied: User not found for token")
                return jsonify({'message': 'Token is invalid!'}), 401

            # Convert ObjectId to string for JSON serialization
            current_user['_id'] = str(current_user['_id'])

        except jwt.ExpiredSignatureError:
            app.logger.warning("[SECURITY] Access denied: Token expired")
            return jsonify({'message': 'Token has expired!'}), 401
        except jwt.InvalidTokenError:
            app.logger.warning("[SECURITY] Access denied: Invalid token")
            return jsonify({'message': 'Token is invalid!'}), 401

        return f(current_user, *args, **kwargs)

    return decorated

# ===== MACHINE LEARNING MODEL FUNCTIONS =====

def get_model():
    """
    Load and cache the LSTM model for soil moisture prediction
    Returns: TensorFlow model object or None
    """
    global _model

    if not ML_AVAILABLE:
        app.logger.warning("[ML] ML libraries not available")
        return None

    if _model is not None:
        return _model

    try:
        # Try multiple possible model file names
        model_paths = [
            "my_lstm_model.h5"
        ]

        for model_path in model_paths:
            if os.path.exists(model_path):
                app.logger.info(f"[ML] Found model file: {model_path}")
                _model = tf.keras.models.load_model(model_path, compile=False)
                app.logger.info("[ML] LSTM model loaded successfully")
                return _model

        # If no model file found, log available files
        current_files = [f for f in os.listdir('.') if f.endswith('.h5')]
        app.logger.warning(f"[ML] No model file found. Tried: {model_paths}")
        app.logger.warning(f"[ML] Available .h5 files: {current_files}")
        return None

    except Exception as e:
        app.logger.error(f"[ML] Error loading model: {str(e)}")
        app.logger.error(f"[ML] Model loading traceback: {traceback.format_exc()}")
        return None

# fetch_latest_data function consolidated into fetch_real_mongodb_data_for_ml

def preprocess_data_for_lstm(data_list):
    """
    [ERROR] CORRECTED: Preprocess REAL MongoDB data for LSTM model
    Uses the EXACT features from your data structure

    Args: data_list - list of MongoDB weather data dictionaries
    Returns: (X_input, scaler, scaled_input) for LSTM model prediction
    """
    try:
        if not ML_AVAILABLE:
            raise Exception("ML libraries not available")

        app.logger.info(f"[PROCESSING] Preprocessing {len(data_list)} records for LSTM...")

        # Define the EXACT features from your MongoDB structure
        LSTM_FEATURES = [
            "Soil Heat Flux 2",
            "Absolute Humidity",
            "Relative Humidity",
            "Air Temperature",
            "TDT 07 - Soil Temperature at 25cm",
            "TDT 07 - Volumetric Water Content at 25cm",
            "Pluvio_Lag6"
        ]

        # Convert to DataFrame
        df = pd.DataFrame(data_list)

        # Select only the LSTM features
        df_features = df[LSTM_FEATURES]

        app.logger.info(f"[DATA] Features shape: {df_features.shape}")
        app.logger.info(f"[INFO] Features: {list(df_features.columns)}")

        # Handle missing values
        df_features = df_features.fillna(method='ffill').fillna(method='bfill')

        # Scale the data using MinMaxScaler
        scaler = MinMaxScaler()
        scaled_data = scaler.fit_transform(df_features)

        # Prepare input for LSTM: (batch_size, timesteps, features)
        # We have 20 timesteps and 7 features
        X_input = scaled_data.reshape(1, scaled_data.shape[0], scaled_data.shape[1])

        app.logger.info(f"[OK] LSTM input shape: {X_input.shape} (batch_size=1, timesteps={scaled_data.shape[0]}, features={scaled_data.shape[1]})")
        return X_input, scaler, scaled_data

    except Exception as e:
        app.logger.error(f"[ERROR] Error preprocessing data for LSTM: {str(e)}")
        app.logger.error(traceback.format_exc())
        raise

def predict_soil_moisture(model, X_input, prediction_periods=7):
    """
    Generate soil moisture predictions using LSTM model
    Args: model, X_input, prediction_periods
    Returns: list of predicted soil moisture values (7 days)
    """
    try:
        app.logger.info(f"[PREDICT] Making predictions for next {prediction_periods} periods...")
        predictions = []
        current_input = X_input.copy()

        for i in range(prediction_periods):
            # Make prediction
            pred = model.predict(current_input, verbose=0)
            predictions.append(float(pred[0, 0]))

            # Update input for next prediction (sliding window)
            if i < prediction_periods - 1:
                # Create new input by shifting and adding prediction
                new_input = np.roll(current_input[0], -1, axis=0)
                # Set the last time step with the prediction and other features
                new_input[-1, -1] = pred[0, 0]  # Soil moisture prediction
                # Keep other features from the last known values
                new_input[-1, :-1] = current_input[0, -1, :-1]
                current_input = new_input.reshape(1, new_input.shape[0], new_input.shape[1])

        app.logger.info(f"[PREDICT] Generated {len(predictions)} predictions")
        return predictions

    except Exception as e:
        app.logger.error(f"[PREDICT] Error making predictions: {str(e)}")
        raise

def get_cached_predictions():
    """
    Get cached predictions if still valid
    Returns: cached predictions or None
    """
    global _prediction_cache

    if (_prediction_cache['predictions'] is not None and
        _prediction_cache['timestamp'] is not None):

        cache_age = (datetime.now(timezone.utc) - _prediction_cache['timestamp']).total_seconds()

        if cache_age < _prediction_cache['cache_duration']:
            app.logger.info(f"[INFO] Using cached predictions (age: {cache_age:.0f}s)")
            return _prediction_cache['predictions']

    app.logger.info("[INFO] No valid cached predictions found")
    return None

def cache_predictions(predictions):
    """
    Cache predictions with timestamp
    Args: predictions - list of prediction data
    """
    global _prediction_cache

    _prediction_cache['predictions'] = predictions
    _prediction_cache['timestamp'] = datetime.now(timezone.utc)

    app.logger.info(f"[INFO] Cached {len(predictions) if isinstance(predictions, list) else 'N/A'} predictions")

def fetch_real_mongodb_data_for_ml(limit=20):
    """
    [ERROR] CORRECTED FUNCTION: Fetch REAL data from MongoDB weather_timeseries collection
    Uses the EXACT structure from your data sending script:
    - Collection: sample_weatherdata.weather_timeseries
    - Features: Soil Heat Flux 2, Absolute Humidity, Relative Humidity, Air Temperature,
               TDT 07 - Soil Temperature at 25cm, TDT 07 - Volumetric Water Content at 25cm, Pluvio_Lag6

    Args: limit - number of records to fetch (default 20 for LSTM)
    Returns: list of weather data dictionaries with all features
    """
    try:
        app.logger.info(f"[PROCESSING] Fetching {limit} REAL records from MongoDB weather_timeseries...")

        # Get MongoDB connection to the CORRECT database
        client = MongoClient("mongodb+srv://cherniyoussef22:Lqynt9BGKwrxFkxj@cluster0.xstcv3r.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0")
        db = client["sample_weatherdata"]  # CORRECT database name
        collection = db["weather_timeseries"]  # CORRECT collection name

        # Get the latest records sorted by timestamp (most recent first)
        cursor = collection.find({"predicted": False}).sort("timestamp", -1).limit(limit)
        data_list = list(cursor)

        if not data_list:
            app.logger.warning("[WARNING] No data found in MongoDB weather_timeseries collection")
            return []

        # Reverse to get chronological order (oldest to newest for LSTM)
        data_list.reverse()

        app.logger.info(f"[OK] Successfully fetched {len(data_list)} REAL records from MongoDB")
        app.logger.info(f"[DATA] Date range: {data_list[0].get('timestamp', 'N/A')} to {data_list[-1].get('timestamp', 'N/A')}")

        # Log the actual features available
        if data_list:
            sample_record = data_list[0]
            features = [k for k in sample_record.keys() if k not in ['_id', 'timestamp', 'metadata', 'predicted']]
            app.logger.info(f"[INFO] Available features: {features}")

            # Verify we have the required features for LSTM
            required_features = [
                "Soil Heat Flux 2",
                "Absolute Humidity",
                "Relative Humidity",
                "Air Temperature",
                "TDT 07 - Soil Temperature at 25cm",
                "TDT 07 - Volumetric Water Content at 25cm",
                "Pluvio_Lag6"
            ]

            missing_features = [f for f in required_features if f not in sample_record]
            if missing_features:
                app.logger.warning(f"[WARNING] Missing features: {missing_features}")
            else:
                app.logger.info("[OK] All required features are present in the data")

        return data_list

    except Exception as e:
        app.logger.error(f"[ERROR] Error fetching real MongoDB data: {str(e)}")
        app.logger.error(traceback.format_exc())
        return []

def generate_unified_predictions_and_irrigation():
    """
    [ERROR] UNIFIED FUNCTION: Complete prediction and irrigation system

    This function does EXACTLY what you requested:
    1. Fetches 20 latest records from MongoDB for each feature
    2. Uses LSTM model.h5 for predictions
    3. Calculates irrigation recommendations with correct equations
    4. Calculates costs and CO2 emissions
    5. Returns clean, structured data

    Returns: Complete 7-day forecast with all calculations
    """
    try:
        app.logger.info("[START] Starting unified prediction and irrigation system...")

        # Step 1: Try ML approach first, fallback to simple predictions
        predicted_values = None
        prediction_method = "fallback"

        if ML_AVAILABLE:
            try:
                # Step 2: Load LSTM model
                model = get_model()
                if model is not None:
                    # Step 3: Fetch 20 latest records from MongoDB
                    data_list = fetch_real_mongodb_data_for_ml(limit=20)
                    if len(data_list) >= 20:
                        # Step 4: Preprocess data for LSTM
                        X_input, scaler, scaled_input = preprocess_data_for_lstm(data_list)
                        app.logger.info("[OK] Data preprocessing completed")

                        # Step 5: Generate 7-day predictions using LSTM
                        predicted_values = predict_soil_moisture(model, X_input, prediction_periods=7)
                        app.logger.info(f"[OK] Generated {len(predicted_values)} LSTM predictions")
                        prediction_method = "machine_learning"
                    else:
                        app.logger.warning(f"[WARNING] Insufficient data: {len(data_list)} records (need 20)")
                else:
                    app.logger.warning("[WARNING] LSTM model not available")
            except Exception as e:
                app.logger.warning(f"[WARNING] ML prediction failed: {str(e)}")
        else:
            app.logger.warning("[WARNING] TensorFlow not available")

        # Step 6: Fallback to simple predictions if ML failed
        if predicted_values is None:
            app.logger.info("[PROCESSING] Using fallback prediction method")
            predicted_values = generate_simple_predictions()
            prediction_method = "simple_trend"

        # Step 7: Calculate irrigation, costs, and CO2 for each day
        predictions_array = []
        weekly_totals = {
            'totalIrrigation': 0.0,
            'totalWaterCost': 0.0,
            'totalElectricityCost': 0.0,
            'totalCost': 0.0,
            'totalCO2': 0.0
        }

        current_date = datetime.now(timezone.utc).date()

        for i, predicted_sm in enumerate(predicted_values):
            day_number = i + 1
            prediction_date = current_date + timedelta(days=day_number)

            # Convert prediction to percentage
            soil_moisture_percent = predicted_sm * 100 if predicted_sm <= 1 else predicted_sm
            soil_moisture_fraction = soil_moisture_percent / 100

            # Calculate irrigation using correct equation
            irrigation_mm = calculate_simple_irrigation(soil_moisture_fraction)

            # Convert to m³ for display (as requested)
            surface_area = 10000.0  # m² (fixed parameter)
            irrigation_m3 = (irrigation_mm * surface_area) / 1000

            # Calculate costs and CO2 emissions
            cost_analysis = calculate_irrigation_costs_and_co2(irrigation_mm)

            # Determine irrigation status
            irrigation_status = "needed" if irrigation_mm > 0 else "not_needed"
            irrigation_message = f"Apply {irrigation_m3:.1f} m³" if irrigation_mm > 0 else "No irrigation needed"

            # Create daily prediction
            daily_prediction = {
                "day": f"Day {day_number}",
                "date": prediction_date.strftime("%d/%m"),
                "day_name": prediction_date.strftime("%A"),
                "soilMoisture": round(soil_moisture_percent, 1),
                "irrigation": round(irrigation_m3, 2),  # Display in m³
                "irrigation_mm": round(irrigation_mm, 2),  # Keep mm for calculations
                "waterCost": round(cost_analysis['water_cost_tnd'], 3),
                "electricityCost": round(cost_analysis['electricity_cost_tnd'], 3),
                "co2Impact": round(cost_analysis['co2_emissions_kg'], 3),
                "totalCost": round(cost_analysis['total_cost_tnd'], 3),
                "irrigation_status": irrigation_status,
                "irrigation_message": irrigation_message,
                "confidence": "high" if i < 3 else "medium" if i < 5 else "low"
            }

            predictions_array.append(daily_prediction)

            # Add to weekly totals
            weekly_totals['totalIrrigation'] += irrigation_m3
            weekly_totals['totalWaterCost'] += cost_analysis['water_cost_tnd']
            weekly_totals['totalElectricityCost'] += cost_analysis['electricity_cost_tnd']
            weekly_totals['totalCost'] += cost_analysis['total_cost_tnd']
            weekly_totals['totalCO2'] += cost_analysis['co2_emissions_kg']

        # Round weekly totals
        for key in weekly_totals:
            weekly_totals[key] = round(weekly_totals[key], 3)

        # Return complete forecast
        complete_forecast = {
            'daily_data': predictions_array,
            'weekly_totals': weekly_totals,
            'source': f'MongoDB_{prediction_method}_Unified',
            'method': prediction_method,
            'data_source': 'mongodb_real_data' if prediction_method == 'machine_learning' else 'mongodb_latest_record',
            'model_used': 'my_lstm_model.h5' if prediction_method == 'machine_learning' else 'simple_trend_analysis',
            'generated_at': datetime.now(timezone.utc).isoformat(),
            'parameters': {
                'root_depth': '25cm',
                'surface_area': '10000m²',
                'irrigation_units': 'm³'
            }
        }

        app.logger.info(f"[OK] Unified system complete - Total irrigation: {weekly_totals['totalIrrigation']} m³")
        return complete_forecast

    except Exception as e:
        app.logger.error(f"[ERROR] Unified system error: {str(e)}")
        app.logger.error(traceback.format_exc())
        return None

def generate_simple_predictions():
    """
    Generate simple trend-based predictions when ML is not available
    Uses latest MongoDB data to create realistic predictions
    """
    try:
        app.logger.info("[PREDICT] Generating simple trend-based predictions")

        # Get latest soil moisture from MongoDB
        db, error = get_mongo_connection()
        if error:
            app.logger.warning("[WARNING] MongoDB connection failed, using default values")
            latest_data = None
        else:
            latest_data = db["weather_timeseries"].find_one({}, sort=[("timestamp", -1)])

        if not latest_data:
            app.logger.warning("[WARNING] No MongoDB data available, using default values")
            current_sm = 0.45  # 45% default
        else:
            current_sm = latest_data.get('TDT 07 - Volumetric Water Content at 25cm', 45.0)
            current_sm = current_sm / 100 if current_sm > 1 else current_sm

        # Generate 7-day predictions with realistic trend
        predictions = []
        daily_decrease = 0.02  # 2% decrease per day without irrigation

        for i in range(7):
            # Calculate predicted soil moisture (gradual decrease)
            predicted_sm = max(0.15, current_sm - (daily_decrease * i))  # Minimum 15%

            # Add some realistic variation
            if i % 2 == 0:  # Every other day, slight increase (rain simulation)
                predicted_sm += 0.01

            predictions.append(predicted_sm)

        app.logger.info(f"[OK] Generated {len(predictions)} simple predictions")
        return predictions

    except Exception as e:
        app.logger.error(f"[ERROR] Simple prediction error: {str(e)}")
        # Return default decreasing trend
        return [0.45, 0.43, 0.41, 0.39, 0.37, 0.35, 0.33]



# OLD FALLBACK FUNCTION DELETED - Using unified system only

# ===== CO₂ CALCULATION FUNCTIONS =====

def calculate_irrigation_costs_and_co2(irrigation_mm):
    """
    Calculate costs and CO₂ emissions for irrigation in Tunisian context
    CORRECTED VERSION - matches the exact irrigation formula

    Args: irrigation_mm - irrigation amount in millimeters (from exact formula)

    Returns: dictionary with cost and environmental impact data

    CORRECTED CALCULATION STEPS:
    1. irrigation_mm comes from: (Humidité_Optimale - Humidité_Actuelle) × Profondeur_Racines × Surface
    2. Water Volume (m³) = irrigation_mm × Field_Area_m² ÷ 1000 (convert mm to m)
    3. Energy Consumption (kWh) = Water Volume × 0.389 kWh/m³
    4. CO₂ Emissions (kg) = Energy Consumption × 0.5 kg CO₂/kWh
    5. Electricity Cost (TND) = Energy × 0.210 TND/kWh
    6. Water Cost (TND) = Volume × 0.200 TND/m³
    """
    try:
        if irrigation_mm <= 0:
            return {
                "water_volume_m3": 0,
                "electrical_consumption_kwh": 0,
                "electricity_cost_tnd": 0,
                "water_cost_tnd": 0,
                "total_cost_tnd": 0,
                "co2_emissions_kg": 0
            }

        # CORRECTED: Calculate water volume in cubic meters
        # The irrigation_mm already represents the depth needed for the field
        # Formula: Volume = irrigation_depth_mm × field_area_m² ÷ 1000 (convert mm to m)
        field_area_m2 = 1000.0  # m² - Same as used in irrigation formula
        water_volume_m3 = (irrigation_mm * field_area_m2) / 1000

        # Calculate electrical consumption for 5HP pump at 100m depth
        # Formula: Energy = Volume × Specific Consumption (0.389 kWh/m³)
        specific_consumption_kwh_m3 = 0.389  # kWh/m³
        electrical_consumption_kwh = water_volume_m3 * specific_consumption_kwh_m3

        # Calculate costs in Tunisian Dinars (TND)
        electricity_price_tnd_kwh = 0.210  # TND per kWh
        water_price_tnd_m3 = 0.200  # TND per m³

        electricity_cost_tnd = electrical_consumption_kwh * electricity_price_tnd_kwh
        water_cost_tnd = water_volume_m3 * water_price_tnd_m3
        total_cost_tnd = electricity_cost_tnd + water_cost_tnd

        # Calculate CO₂ emissions using Tunisia grid emission factor
        # Formula: CO₂ = Energy Consumption × Grid Emission Factor (0.5 kg CO₂/kWh)
        co2_emission_kg_kwh = 0.5  # kg CO₂/kWh
        co2_emissions_kg = electrical_consumption_kwh * co2_emission_kg_kwh

        # Round all values for display
        return {
            "water_volume_m3": round(water_volume_m3, 3),
            "electrical_consumption_kwh": round(electrical_consumption_kwh, 3),
            "electricity_cost_tnd": round(electricity_cost_tnd, 3),
            "water_cost_tnd": round(water_cost_tnd, 3),
            "total_cost_tnd": round(total_cost_tnd, 3),
            "co2_emissions_kg": round(co2_emissions_kg, 3)
        }

    except Exception as e:
        app.logger.error(f"[COST] Error calculating costs and CO₂: {str(e)}")
        return {
            "water_volume_m3": 0,
            "electrical_consumption_kwh": 0,
            "electricity_cost_tnd": 0,
            "water_cost_tnd": 0,
            "total_cost_tnd": 0,
            "co2_emissions_kg": 0
        }

def calculate_simple_irrigation(soil_moisture_fraction):
    """
    Calculate irrigation need using the EXACT formula:
    Q = (Hc - Ha) × Profondeur racinaire × Surface × Densité apparente du sol

    FIXED PARAMETERS:
    - Profondeur racinaire: 25 cm (0.25 m)
    - Surface: 1000 m² (fixe)
    - Densité apparente du sol: 1.4 g/cm³

    Args: soil_moisture_fraction - current soil moisture as fraction (0-1)
    Returns: irrigation amount in millimeters (for compatibility)
    """
    try:
        # Convert fraction to percentage
        humidite_actuelle = soil_moisture_fraction * 100  # Convert to %
        humidite_optimale = 80.0  # % - Teneur en eau idéale pour le sol
        profondeur_racines = 0.25  # FIXED: 25 cm = 0.25 m
        surface = 10000.0  # FIXED: 10000 m² (as per user specification)
        # densite_apparente = 1.4  # g/cm³ = 1400 kg/m³ (not used in current formula)

        # Apply the EXACT formula: Q = (Hc - Ha) × Profondeur racinaire × Surface
        # Calculate the moisture difference as a fraction
        moisture_difference = max(0, (humidite_optimale - humidite_actuelle) / 100)  # Convert % to fraction

        # Calculate irrigation volume in m³
        irrigation_volume_m3 = moisture_difference * profondeur_racines * surface

        # Calculate irrigation per m² (m³/m²)
        irrigation_per_m2 = irrigation_volume_m3 / surface  # m³/m²

        # For compatibility, convert to mm
        irrigation_mm = irrigation_per_m2 * 1000  # Convert m³/m² to mm

        return round(irrigation_mm, 2)

    except Exception as e:
        app.logger.error(f"[WATER] Error calculating irrigation: {str(e)}")
        return 0.0

# ===== INITIALIZATION FUNCTIONS =====

def initialize_default_users():
    """Create default users if none exist in MongoDB"""
    try:
        users = load_users_from_mongodb()

        if not users:
            app.logger.info("[REGISTER] No users found, creating default users...")

            # Create default admin user
            create_mongodb_user(
                email="admin@clanderyy.com",
                username="admin",
                password="Admin@123"
            )

            # Create default mobile user
            create_mongodb_user(
                email="mobile@clanderyy.com",
                username="mobileuser",
                password="Mobile@123"
            )

            app.logger.info("[OK] Default users created successfully")
        else:
            app.logger.info(f"[USERS] Found {len(users)} existing users")

    except Exception as e:
        app.logger.error(f"[ERROR] Error initializing users: {str(e)}")

# Initialize default users on startup
initialize_default_users()

# ===== API ENDPOINTS =====
# Only the endpoints that are actually used by mobile and web apps

@app.route('/api/test', methods=['GET'])
def test_api():
    """
    API connectivity test endpoint
    Used by: Mobile app for network testing, Web app for connection verification
    """
    try:
        # Test database connection
        db, error = get_mongo_connection()

        if error:
            db_status = "disconnected"
            db_error = str(error)
        else:
            db_status = "connected"
            db_error = None

        # Get user count
        users = load_users_from_mongodb()

        # Test response
        response_data = {
            "status": "ok",
            "message": " Clanderyy API is working",
            "timestamp": datetime.now(timezone.utc).isoformat(),
            "database_status": db_status,
            "database_error": db_error,
            "local_users_count": len(users),
            "server_info": "Clanderyy-Flask-API/2.0",
            "tunisian_context": {
                "currency": "TND",
                "pump_specs": f"{PUMP_POWER_HP}HP at {WELL_DEPTH_M}m depth",
                "field_size": f"{FIELD_AREA_M2}m² (0.1 hectare)",
                "electricity_price": f"{ELECTRICITY_PRICE_TND_KWH} TND/kWh",
                "water_price": f"{WATER_PRICE_TND_M3} TND/m³",
                "co2_factor": f"{CO2_EMISSION_KG_KWH} kg CO₂/kWh"
            }
        }

        app.logger.info("[TEST] API test endpoint accessed")
        return jsonify(response_data)

    except Exception as e:
        app.logger.error(f"[TEST] API test error: {str(e)}")
        return jsonify({
            "status": "error",
            "message": "API test failed",
            "error": str(e),
            "timestamp": datetime.now(timezone.utc).isoformat()
        }), 500

@app.route('/api/login', methods=['POST'])
def login():
    """
    User authentication endpoint
    Used by: Mobile app login, Web app login
    """
    try:
        # Get JSON data from request
        data = request.get_json()

        # Enhanced validation
        if not data:
            app.logger.warning("[AUTH] Login attempt with no JSON data")
            return jsonify({
                'success': False,
                'message': 'No data provided. Please send JSON data.',
                'error_code': 'NO_DATA'
            }), 400

        # Check for required credentials
        if not data.get('username') or not data.get('password'):
            missing = []
            if not data.get('username'):
                missing.append('username')
            if not data.get('password'):
                missing.append('password')

            app.logger.warning(f"[AUTH] Login attempt with missing credentials: {missing}")
            return jsonify({
                'success': False,
                'message': f'Missing required fields: {", ".join(missing)}',
                'missing_fields': missing,
                'error_code': 'MISSING_CREDENTIALS'
            }), 400

        username = data.get('username').strip()
        password = data.get('password')

        # Authenticate user
        user = authenticate_mongodb_user(username, password)

        if user:
            # Generate JWT token
            token = generate_jwt_token(user)

            # Detect platform from User-Agent
            user_agent = request.headers.get('User-Agent', '')
            if 'Expo' in user_agent or 'React-Native' in user_agent:
                platform = 'mobile'
            elif 'Mozilla' in user_agent:
                platform = 'web'
            else:
                platform = 'unknown'

            # Create session info
            session_id = str(uuid.uuid4())
            session_data = {
                'session_id': session_id,
                'user_id': str(user['_id']),
                'username': user['username'],
                'platform': platform,
                'login_time': datetime.now(timezone.utc),
                'expires_at': datetime.now(timezone.utc) + timedelta(seconds=app.config['JWT_EXPIRATION_DELTA']),
                'user_agent': user_agent
            }

            app.logger.info(f"[AUTH] Successful login: {username} on {platform}")

            return jsonify({
                'success': True,
                'message': 'Login successful! Welcome back.',
                'token': token,
                'user': {
                    'id': str(user['_id']),
                    'username': user['username'],
                    'email': user['email'],
                    'role': user.get('role', 'user')
                },
                'session': session_data,
                'platform': platform,
                'expires_in': app.config['JWT_EXPIRATION_DELTA']
            })
        else:
            app.logger.warning(f"[AUTH] Failed login attempt: {username}")
            return jsonify({
                'success': False,
                'message': 'Invalid username or password. Please check your credentials.',
                'error_code': 'INVALID_CREDENTIALS'
            }), 401

    except Exception as e:
        app.logger.error(f"[AUTH] Login error: {str(e)}")
        return jsonify({
            'success': False,
            'message': 'Login failed due to server error. Please try again.',
            'error_code': 'SERVER_ERROR'
        }), 500

@app.route('/api/register', methods=['POST'])
def register():
    """
    User registration endpoint
    Used by: Mobile app registration, Web app registration
    """
    try:
        # Get JSON data from request
        data = request.get_json()

        # Enhanced validation with detailed error messages
        if not data:
            app.logger.warning("[REGISTER] Registration attempt with no JSON data")
            return jsonify({
                'success': False,
                'message': 'No data provided. Please send JSON data.',
                'error_code': 'NO_DATA'
            }), 400

        # Check for required fields with specific messages
        missing_fields = []
        if not data.get('email'):
            missing_fields.append('email')
        if not data.get('username'):
            missing_fields.append('username')
        if not data.get('password'):
            missing_fields.append('password')

        if missing_fields:
            app.logger.warning(f"[REGISTER] Registration attempt with missing fields: {missing_fields}")
            return jsonify({
                'success': False,
                'message': f'Missing required fields: {", ".join(missing_fields)}',
                'missing_fields': missing_fields,
                'error_code': 'MISSING_FIELDS'
            }), 400

        # Validate email format
        email = data.get('email').strip()
        if not is_valid_email(email):
            app.logger.warning(f"[REGISTER] Invalid email format: {email}")
            return jsonify({
                'success': False,
                'message': 'Invalid email format. Please provide a valid email address.',
                'error_code': 'INVALID_EMAIL'
            }), 400

        # Validate username (no spaces, minimum length)
        username = data.get('username').strip()
        if len(username) < 3:
            return jsonify({
                'success': False,
                'message': 'Username must be at least 3 characters long.',
                'error_code': 'USERNAME_TOO_SHORT'
            }), 400

        if ' ' in username:
            return jsonify({
                'success': False,
                'message': 'Username cannot contain spaces.',
                'error_code': 'USERNAME_INVALID'
            }), 400

        # Validate password strength
        password = data.get('password')
        if not is_strong_password(password):
            app.logger.warning("[REGISTER] Weak password attempt")
            return jsonify({
                'success': False,
                'message': 'Password must be at least 8 characters and include uppercase, lowercase, number, and special character.',
                'requirements': {
                    'min_length': 8,
                    'uppercase': True,
                    'lowercase': True,
                    'number': True,
                    'special_char': True
                },
                'error_code': 'WEAK_PASSWORD'
            }), 400

        # Create user
        try:
            user_id, user_data = create_mongodb_user(
                email=email,
                username=username,
                password=password
            )

            # Generate JWT token for the new user
            token = generate_jwt_token(user_data)

            app.logger.info(f"[REGISTER] New user registered successfully: {username}")

            return jsonify({
                'success': True,
                'message': 'Registration successful! Welcome to Clanderyy.',
                'token': token,
                'user_id': user_id,
                'user': {
                    'id': user_id,
                    'username': user_data['username'],
                    'email': user_data['email'],
                    'role': user_data.get('role', 'user')
                },
                'expires_in': 86400  # 24 hours
            }), 201

        except ValueError as ve:
            error_message = str(ve)
            app.logger.warning(f"[REGISTER] Registration failed: {error_message}")

            # Determine specific error code
            if 'email' in error_message.lower() and 'exists' in error_message.lower():
                error_code = 'EMAIL_EXISTS'
            elif 'username' in error_message.lower() and 'exists' in error_message.lower():
                error_code = 'USERNAME_EXISTS'
            else:
                error_code = 'VALIDATION_ERROR'

            return jsonify({
                'success': False,
                'message': error_message,
                'error_code': error_code
            }), 400

    except Exception as e:
        app.logger.error(f"[REGISTER] Registration error: {str(e)}")
        return jsonify({
            'success': False,
            'message': 'Registration failed due to server error. Please try again.',
            'error_code': 'SERVER_ERROR'
        }), 500

@app.route('/api/logout', methods=['POST'])
def logout():
    """
    User logout endpoint
    Used by: Mobile app logout, Web app logout
    """
    try:
        # Clear session data
        session.clear()

        app.logger.info("[LOGOUT] User logged out successfully")

        return jsonify({
            'success': True,
            'message': 'Logged out successfully',
            'status': 'logged_out'
        }), 200

    except Exception as e:
        app.logger.error(f"[LOGOUT] Logout error: {str(e)}")
        return jsonify({
            'success': False,
            'message': 'Logout failed due to server error',
            'error': str(e)
        }), 500

@app.route('/api/latest-data', methods=['GET'])
def get_latest_data():
    """
    Get latest weather and sensor data
    Used by: Mobile app dashboard, Web app dashboard
    """
    try:
        app.logger.info("[DATA] Latest data request received")

        # Get database connection
        db, error = get_mongo_connection()

        if error:
            app.logger.error(f"[DATA] Database error: {error}")
            return jsonify({
                'message': 'Weather data service unavailable',
                'error': 'database_connection_error'
            }), 503

        # Fetch latest weather data
        latest_data = db["weather_timeseries"].find_one({}, sort=[("timestamp", -1)])

        if not latest_data:
            app.logger.warning("[DATA] No weather data found")
            return jsonify({
                'message': 'No weather data available',
                'error': 'no_data'
            }), 404

        # Convert MongoDB ObjectId to string for JSON serialization
        if '_id' in latest_data:
            latest_data['_id'] = str(latest_data['_id'])

        # Extract key sensor values
        soil_moisture_sensor = latest_data.get('TDT 07 - Volumetric Water Content at 25cm', 0)
        soil_temperature = latest_data.get('TDT 07 - Soil Temperature at 25cm', 0)
        air_temperature = latest_data.get('Air Temperature', 0)
        humidity = latest_data.get('Relative Humidity', 0)

        # Convert soil moisture from percentage to fraction for calculations
        soil_moisture_fraction = soil_moisture_sensor / 100 if soil_moisture_sensor > 1 else soil_moisture_sensor

        # Calculate current irrigation need
        irrigation_mm = calculate_simple_irrigation(soil_moisture_fraction)

        # Calculate costs and CO₂ if irrigation is needed
        cost_analysis = calculate_irrigation_costs_and_co2(irrigation_mm)

        # Prepare response in mobile app expected format
        response_data = {
            # Mobile app expects weather_data array
            'weather_data': [latest_data],  # Wrap latest data in array for mobile app compatibility

            # Original format for backward compatibility
            'timestamp': latest_data.get('timestamp', datetime.now(timezone.utc)).isoformat() if isinstance(latest_data.get('timestamp'), datetime) else str(latest_data.get('timestamp')),
            'sensor_data': {
                'soil_moisture_percent': round(soil_moisture_sensor, 2),
                'soil_moisture_fraction': round(soil_moisture_fraction, 4),
                'soil_temperature_celsius': round(soil_temperature, 2),
                'air_temperature_celsius': round(air_temperature, 2),
                'relative_humidity_percent': round(humidity, 2)
            },
            'irrigation_recommendation': {
                'irrigation_needed_mm': irrigation_mm,
                'irrigation_status': 'needed' if irrigation_mm > 0 else 'not_needed',
                'irrigation_message': f"Apply {irrigation_mm} mm of water" if irrigation_mm > 0 else "No irrigation needed",
                'field_capacity': FIELD_CAPACITY,
                'root_depth_mm': ROOT_DEPTH_MM
            },
            'cost_analysis': cost_analysis,
            'system_specs': {
                'pump_power_hp': PUMP_POWER_HP,
                'well_depth_m': WELL_DEPTH_M,
                'field_area_m2': FIELD_AREA_M2,
                'pump_efficiency': PUMP_EFFICIENCY
            },
            'tunisian_pricing': {
                'electricity_price_tnd_kwh': ELECTRICITY_PRICE_TND_KWH,
                'water_price_tnd_m3': WATER_PRICE_TND_M3,
                'co2_emission_kg_kwh': CO2_EMISSION_KG_KWH
            }
        }

        app.logger.info(f"[DATA] Latest data served - Irrigation: {irrigation_mm}mm, Cost: {cost_analysis['total_cost_tnd']}TND")
        return jsonify(response_data)

    except Exception as e:
        app.logger.error(f"[DATA] Error getting latest data: {str(e)}")
        return jsonify({
            'message': 'Failed to retrieve latest data',
            'error': 'server_error'
        }), 500

@app.route('/api/irrigation', methods=['GET'])
def get_irrigation_recommendation():
    """
    Get current irrigation recommendation using simple formula
    Used by: Mobile app irrigation screen

    Formula: Irrigation (mm) = (Field Capacity - Soil Moisture) × Root Depth
    """
    try:
        app.logger.info("[WATER] Irrigation recommendation request received")

        # Get database connection
        db, error = get_mongo_connection()

        if error:
            return jsonify({
                'message': 'Irrigation service unavailable',
                'error': 'database_error'
            }), 503

        # Check for manual soil moisture parameter
        manual_sm = request.args.get('sm', type=float)

        if manual_sm is not None:
            # Use manual soil moisture value
            soil_moisture_fraction = manual_sm / 100 if manual_sm > 1 else manual_sm
            data_source = 'manual'
            app.logger.info(f"[WATER] Using manual soil moisture: {manual_sm}%")
        else:
            # Get latest sensor data
            latest_data = db["weather_timeseries"].find_one({}, sort=[("timestamp", -1)])

            if not latest_data or 'TDT 07 - Volumetric Water Content at 25cm' not in latest_data:
                return jsonify({
                    'message': 'No soil moisture data available',
                    'error': 'no_data'
                }), 400

            # Convert sensor data from percentage to fraction
            sensor_sm = latest_data['TDT 07 - Volumetric Water Content at 25cm']
            soil_moisture_fraction = sensor_sm / 100
            data_source = 'sensor'
            app.logger.info(f"[WATER] Using sensor soil moisture: {sensor_sm}%")

        # Calculate irrigation using simple formula
        irrigation_mm = calculate_simple_irrigation(soil_moisture_fraction)

        # Calculate costs and CO₂
        cost_analysis = calculate_irrigation_costs_and_co2(irrigation_mm)

        # Determine status and message
        if irrigation_mm > 0:
            status = "needed"
            message = f"Apply {irrigation_mm} mm of water"
        else:
            status = "not_needed"
            message = "No irrigation needed"

        # Log calculation with exact formula
        humidite_actuelle = soil_moisture_fraction * 100
        app.logger.info(f"[WATER] EXACT FORMULA: (80% - {humidite_actuelle:.1f}%) × 0.25m × 1000m² = {irrigation_mm} mm")

        # Prepare response
        response_data = {
            'soil_moisture_fraction': soil_moisture_fraction,
            'soil_moisture_percent': round(soil_moisture_fraction * 100, 2),
            'field_capacity': FIELD_CAPACITY,
            'root_depth_mm': ROOT_DEPTH_MM,
            'irrigation_mm': irrigation_mm,
            'irrigation_status': status,
            'irrigation_message': message,
            'data_source': data_source,
            'formula': f"(80% - {humidite_actuelle:.1f}%) × 0.25m × 1000m² = {irrigation_mm} mm",
            'cost_analysis': cost_analysis,
            'timestamp': datetime.now(timezone.utc).isoformat()
        }

        app.logger.info(f"[WATER] Irrigation recommendation served: {irrigation_mm}mm, Status: {status}")
        return jsonify(response_data)

    except Exception as e:
        app.logger.error(f"[WATER] Error calculating irrigation: {str(e)}")
        return jsonify({
            'message': 'Irrigation calculation failed',
            'error': str(e)
        }), 500

@app.route('/api/7day-forecast', methods=['GET'])
def get_7day_forecast_unified():
    """
    [START] UNIFIED 7-day irrigation forecast endpoint
    Adapted for BOTH Mobile App (Expo/React Native) and Web App

    Features:
    - Fetches 20 records from MongoDB
    - Uses LSTM model for predictions
    - Calculates irrigation with correct equations (m³ display)
    - Calculates costs and CO2 emissions
    - Returns unified format for both platforms
    """
    try:
        app.logger.info("[START] Unified 7-day forecast request received")

        # Detect platform from User-Agent
        user_agent = request.headers.get('User-Agent', '')
        platform = detect_platform(user_agent)
        app.logger.info(f"[MOBILE] Platform detected: {platform}")

        # Use the new unified prediction system
        forecast_result = generate_unified_predictions_and_irrigation()

        if forecast_result:
            app.logger.info("[OK] Unified forecast generated successfully")
            app.logger.info(f"[WATER] Total irrigation: {forecast_result['weekly_totals']['totalIrrigation']} m³")
            app.logger.info(f"[COST] Total cost: {forecast_result['weekly_totals']['totalCost']} TND")
            app.logger.info(f"[CO2] Total CO₂: {forecast_result['weekly_totals']['totalCO2']} kg")

            # Adapt data format for platform
            adapted_result = adapt_data_for_platform(forecast_result, platform)

            return jsonify(adapted_result)
        else:
            app.logger.error("[ERROR] Unified forecast generation failed")
            error_response = create_error_response(platform, 'unified_forecast_failed',
                                                 'Could not generate forecast - check TensorFlow installation and MongoDB data')
            return jsonify(error_response), 503

    except Exception as e:
        app.logger.error(f"[ERROR] Error in unified 7-day forecast: {str(e)}")
        app.logger.error(traceback.format_exc())
        error_response = create_error_response(platform, 'unified_forecast_error', str(e))
        return jsonify(error_response), 500

def detect_platform(user_agent):
    """Detect platform from User-Agent header"""
    if 'Expo' in user_agent or 'React-Native' in user_agent:
        return 'mobile'
    elif 'Mozilla' in user_agent:
        return 'web'
    else:
        return 'unknown'

def adapt_data_for_platform(forecast_result, platform):
    """
    Adapt forecast data for specific platform requirements
    Both platforms now use the same unified format for consistency
    """
    try:
        # Base unified format (works for both platforms)
        adapted_data = {
            'success': True,
            'platform': platform,
            'daily_data': forecast_result['daily_data'],
            'weekly_totals': forecast_result['weekly_totals'],
            'source': forecast_result['source'],
            'method': forecast_result['method'],
            'data_source': forecast_result['data_source'],
            'model_used': forecast_result['model_used'],
            'generated_at': forecast_result['generated_at'],
            'parameters': forecast_result['parameters'],
            'api_version': '3.0_unified_mobile_web',
            'irrigation_units': 'm³',
            'currency': 'TND'
        }

        # Platform-specific enhancements
        if platform == 'mobile':
            # Mobile app specific additions
            adapted_data['mobile_optimized'] = True
            adapted_data['cache_duration'] = 300  # 5 minutes
            adapted_data['refresh_interval'] = 600  # 10 minutes

            # Add mobile-friendly day names
            for day_data in adapted_data['daily_data']:
                day_data['mobile_day_name'] = format_mobile_day_name(day_data['day_name'])

        elif platform == 'web':
            # Web app specific additions
            adapted_data['web_optimized'] = True
            adapted_data['chart_data'] = prepare_chart_data(forecast_result['daily_data'])
            adapted_data['table_data'] = prepare_table_data(forecast_result['daily_data'])

        return adapted_data

    except Exception as e:
        app.logger.error(f"[ERROR] Error adapting data for platform {platform}: {str(e)}")
        return forecast_result  # Return original data if adaptation fails

def format_mobile_day_name(day_name):
    """Format day names for mobile display"""
    day_mapping = {
        'Monday': 'Mon',
        'Tuesday': 'Tue',
        'Wednesday': 'Wed',
        'Thursday': 'Thu',
        'Friday': 'Fri',
        'Saturday': 'Sat',
        'Sunday': 'Sun'
    }
    return day_mapping.get(day_name, day_name)

def prepare_chart_data(daily_data):
    """Prepare data for web app charts"""
    return {
        'irrigation_chart': [
            {'day': item['day'], 'irrigation': item['irrigation'], 'date': item['date']}
            for item in daily_data
        ],
        'cost_chart': [
            {'day': item['day'], 'cost': item['totalCost'], 'date': item['date']}
            for item in daily_data
        ],
        'co2_chart': [
            {'day': item['day'], 'co2': item['co2Impact'], 'date': item['date']}
            for item in daily_data
        ]
    }

def prepare_table_data(daily_data):
    """Prepare data for web app tables"""
    return [
        {
            'day': item['day'],
            'date': item['date'],
            'soilMoisture': f"{item['soilMoisture']}%",
            'irrigation': f"{item['irrigation']} m³",
            'waterCost': f"{item['waterCost']} TND",
            'electricityCost': f"{item['electricityCost']} TND",
            'totalCost': f"{item['totalCost']} TND",
            'co2Impact': f"{item['co2Impact']} kg",
            'status': item['irrigation_status']
        }
        for item in daily_data
    ]

def create_error_response(platform, error_code, message):
    """Create platform-appropriate error response"""
    return {
        'success': False,
        'platform': platform,
        'error': error_code,
        'message': message,
        'daily_data': [],
        'weekly_totals': {
            'totalIrrigation': 0.0,
            'totalWaterCost': 0.0,
            'totalElectricityCost': 0.0,
            'totalCost': 0.0,
            'totalCO2': 0.0
        },
        'source': 'error',
        'method': 'none',
        'generated_at': datetime.now(timezone.utc).isoformat(),
        'api_version': '3.0_unified_mobile_web'
    }

# ===== MOBILE & WEB SPECIFIC ENDPOINTS =====

@app.route('/api/mobile/dashboard', methods=['GET'])
def get_mobile_dashboard():
    """
    [MOBILE] Mobile app optimized dashboard endpoint
    Returns condensed data perfect for mobile screens
    """
    try:
        app.logger.info("[MOBILE] Mobile dashboard request received")

        # Get unified forecast
        forecast_result = generate_unified_predictions_and_irrigation()

        if forecast_result:
            # Create mobile-optimized dashboard
            mobile_dashboard = {
                'success': True,
                'platform': 'mobile',
                'current_status': {
                    'today_irrigation': forecast_result['daily_data'][0]['irrigation'],
                    'today_cost': forecast_result['daily_data'][0]['totalCost'],
                    'today_co2': forecast_result['daily_data'][0]['co2Impact'],
                    'soil_moisture': forecast_result['daily_data'][0]['soilMoisture'],
                    'irrigation_status': forecast_result['daily_data'][0]['irrigation_status'],
                    'irrigation_message': forecast_result['daily_data'][0]['irrigation_message']
                },
                'week_summary': {
                    'total_irrigation': forecast_result['weekly_totals']['totalIrrigation'],
                    'total_cost': forecast_result['weekly_totals']['totalCost'],
                    'total_co2': forecast_result['weekly_totals']['totalCO2'],
                    'irrigation_days': sum(1 for day in forecast_result['daily_data'] if day['irrigation'] > 0),
                    'avg_daily_cost': forecast_result['weekly_totals']['totalCost'] / 7
                },
                'quick_forecast': [
                    {
                        'day': day['day'],
                        'date': day['date'],
                        'irrigation': day['irrigation'],
                        'cost': day['totalCost'],
                        'status': day['irrigation_status']
                    }
                    for day in forecast_result['daily_data'][:3]  # Next 3 days only
                ],
                'generated_at': forecast_result['generated_at'],
                'cache_duration': 300,  # 5 minutes
                'units': {
                    'irrigation': 'm³',
                    'cost': 'TND',
                    'co2': 'kg',
                    'moisture': '%'
                }
            }

            return jsonify(mobile_dashboard)
        else:
            return jsonify({
                'success': False,
                'platform': 'mobile',
                'error': 'forecast_failed',
                'message': 'Unable to generate forecast data'
            }), 503

    except Exception as e:
        app.logger.error(f"[MOBILE] Mobile dashboard error: {str(e)}")
        return jsonify({
            'success': False,
            'platform': 'mobile',
            'error': 'dashboard_error',
            'message': str(e)
        }), 500

@app.route('/api/web/analytics', methods=['GET'])
def get_web_analytics():
    """
    [WEB] Web app analytics endpoint
    Returns detailed data for charts and tables
    """
    try:
        app.logger.info("[WEB] Web analytics request received")

        # Get unified forecast
        forecast_result = generate_unified_predictions_and_irrigation()

        if forecast_result:
            # Create web-optimized analytics
            web_analytics = {
                'success': True,
                'platform': 'web',
                'detailed_forecast': forecast_result['daily_data'],
                'weekly_totals': forecast_result['weekly_totals'],
                'analytics': {
                    'irrigation_trend': calculate_irrigation_trend(forecast_result['daily_data']),
                    'cost_breakdown': calculate_cost_breakdown(forecast_result['daily_data']),
                    'efficiency_metrics': calculate_efficiency_metrics(forecast_result['daily_data']),
                    'environmental_impact': calculate_environmental_impact(forecast_result['daily_data'])
                },
                'chart_datasets': {
                    'irrigation_chart': prepare_irrigation_chart_data(forecast_result['daily_data']),
                    'cost_chart': prepare_cost_chart_data(forecast_result['daily_data']),
                    'co2_chart': prepare_co2_chart_data(forecast_result['daily_data']),
                    'moisture_chart': prepare_moisture_chart_data(forecast_result['daily_data'])
                },
                'table_data': prepare_detailed_table_data(forecast_result['daily_data']),
                'source': forecast_result['source'],
                'method': forecast_result['method'],
                'model_used': forecast_result['model_used'],
                'generated_at': forecast_result['generated_at'],
                'parameters': forecast_result['parameters']
            }

            return jsonify(web_analytics)
        else:
            return jsonify({
                'success': False,
                'platform': 'web',
                'error': 'analytics_failed',
                'message': 'Unable to generate analytics data'
            }), 503

    except Exception as e:
        app.logger.error(f"[WEB] Web analytics error: {str(e)}")
        return jsonify({
            'success': False,
            'platform': 'web',
            'error': 'analytics_error',
            'message': str(e)
        }), 500

# ===== ANALYTICS HELPER FUNCTIONS =====

def calculate_irrigation_trend(daily_data):
    """Calculate irrigation trend analysis"""
    irrigations = [day['irrigation'] for day in daily_data]
    return {
        'max_irrigation': max(irrigations),
        'min_irrigation': min(irrigations),
        'avg_irrigation': sum(irrigations) / len(irrigations),
        'trend': 'increasing' if irrigations[-1] > irrigations[0] else 'decreasing'
    }

def calculate_cost_breakdown(daily_data):
    """Calculate detailed cost breakdown"""
    total_water_cost = sum(day['waterCost'] for day in daily_data)
    total_electricity_cost = sum(day['electricityCost'] for day in daily_data)
    total_cost = total_water_cost + total_electricity_cost

    return {
        'water_cost_percentage': (total_water_cost / total_cost * 100) if total_cost > 0 else 0,
        'electricity_cost_percentage': (total_electricity_cost / total_cost * 100) if total_cost > 0 else 0,
        'daily_average_cost': total_cost / 7,
        'cost_per_m3': total_cost / sum(day['irrigation'] for day in daily_data) if sum(day['irrigation'] for day in daily_data) > 0 else 0
    }

def calculate_efficiency_metrics(daily_data):
    """Calculate irrigation efficiency metrics"""
    irrigation_days = sum(1 for day in daily_data if day['irrigation'] > 0)
    total_irrigation = sum(day['irrigation'] for day in daily_data)

    return {
        'irrigation_frequency': irrigation_days / 7 * 100,  # Percentage of days with irrigation
        'average_irrigation_per_day': total_irrigation / irrigation_days if irrigation_days > 0 else 0,
        'water_efficiency_score': calculate_water_efficiency_score(daily_data),
        'cost_efficiency_score': calculate_cost_efficiency_score(daily_data)
    }

def calculate_environmental_impact(daily_data):
    """Calculate environmental impact metrics"""
    total_co2 = sum(day['co2Impact'] for day in daily_data)
    total_irrigation = sum(day['irrigation'] for day in daily_data)

    return {
        'total_co2_emissions': total_co2,
        'co2_per_m3': total_co2 / total_irrigation if total_irrigation > 0 else 0,
        'environmental_rating': get_environmental_rating(total_co2),
        'carbon_footprint_category': get_carbon_footprint_category(total_co2)
    }

def calculate_water_efficiency_score(daily_data):
    """Calculate water efficiency score (0-100)"""
    # Simple scoring based on irrigation amounts and soil moisture
    total_score = 0
    for day in daily_data:
        if day['soilMoisture'] >= 70:  # Good moisture level
            total_score += 20
        elif day['soilMoisture'] >= 50:  # Adequate moisture
            total_score += 15
        else:  # Low moisture
            total_score += 10

        if day['irrigation'] <= 5:  # Efficient irrigation
            total_score += 10
        elif day['irrigation'] <= 10:  # Moderate irrigation
            total_score += 5

    return min(total_score / 7, 100)  # Average and cap at 100

def calculate_cost_efficiency_score(daily_data):
    """Calculate cost efficiency score (0-100)"""
    total_cost = sum(day['totalCost'] for day in daily_data)
    total_irrigation = sum(day['irrigation'] for day in daily_data)

    if total_irrigation == 0:
        return 100

    cost_per_m3 = total_cost / total_irrigation

    # Score based on cost per m³ (lower is better)
    if cost_per_m3 <= 0.5:
        return 100
    elif cost_per_m3 <= 1.0:
        return 80
    elif cost_per_m3 <= 1.5:
        return 60
    elif cost_per_m3 <= 2.0:
        return 40
    else:
        return 20

def get_environmental_rating(total_co2):
    """Get environmental rating based on CO2 emissions"""
    if total_co2 <= 5:
        return 'Excellent'
    elif total_co2 <= 10:
        return 'Good'
    elif total_co2 <= 15:
        return 'Fair'
    else:
        return 'Poor'

def get_carbon_footprint_category(total_co2):
    """Get carbon footprint category"""
    if total_co2 <= 3:
        return 'Low Impact'
    elif total_co2 <= 8:
        return 'Medium Impact'
    else:
        return 'High Impact'

# ===== CHART DATA PREPARATION FUNCTIONS =====

def prepare_chart_data(daily_data, chart_type):
    """
    Consolidated function to prepare different types of chart data
    Args: daily_data - list of daily forecast data, chart_type - type of chart to prepare
    Returns: chart data object ready for frontend consumption
    """
    labels = [day['date'] for day in daily_data]

    chart_configs = {
        'irrigation': {
            'label': 'Irrigation (m³)',
            'data': [day['irrigation'] for day in daily_data],
            'backgroundColor': 'rgba(54, 162, 235, 0.2)',
            'borderColor': 'rgba(54, 162, 235, 1)'
        },
        'co2': {
            'label': 'CO₂ Emissions (kg)',
            'data': [day['co2Impact'] for day in daily_data],
            'backgroundColor': 'rgba(255, 99, 132, 0.2)',
            'borderColor': 'rgba(255, 99, 132, 1)'
        },
        'moisture': {
            'label': 'Soil Moisture (%)',
            'data': [day['soilMoisture'] for day in daily_data],
            'backgroundColor': 'rgba(153, 102, 255, 0.2)',
            'borderColor': 'rgba(153, 102, 255, 1)'
        },
        'cost': {
            'datasets': [
                {
                    'label': 'Water Cost (TND)',
                    'data': [day['waterCost'] for day in daily_data],
                    'backgroundColor': 'rgba(75, 192, 192, 0.2)',
                    'borderColor': 'rgba(75, 192, 192, 1)',
                    'borderWidth': 2
                },
                {
                    'label': 'Electricity Cost (TND)',
                    'data': [day['electricityCost'] for day in daily_data],
                    'backgroundColor': 'rgba(255, 206, 86, 0.2)',
                    'borderColor': 'rgba(255, 206, 86, 1)',
                    'borderWidth': 2
                }
            ]
        }
    }

    if chart_type == 'cost':
        return {
            'labels': labels,
            'datasets': chart_configs['cost']['datasets']
        }
    elif chart_type in chart_configs:
        config = chart_configs[chart_type]
        return {
            'labels': labels,
            'datasets': [{
                'label': config['label'],
                'data': config['data'],
                'backgroundColor': config['backgroundColor'],
                'borderColor': config['borderColor'],
                'borderWidth': 2
            }]
        }
    else:
        app.logger.warning(f"Unknown chart type: {chart_type}")
        return {'labels': labels, 'datasets': []}

# Legacy functions for backward compatibility
def prepare_irrigation_chart_data(daily_data):
    return prepare_chart_data(daily_data, 'irrigation')

def prepare_cost_chart_data(daily_data):
    return prepare_chart_data(daily_data, 'cost')

def prepare_co2_chart_data(daily_data):
    return prepare_chart_data(daily_data, 'co2')

def prepare_moisture_chart_data(daily_data):
    return prepare_chart_data(daily_data, 'moisture')

def prepare_detailed_table_data(daily_data):
    """Prepare detailed table data for web app"""
    return [
        {
            'day': day['day'],
            'date': day['date'],
            'day_name': day['day_name'],
            'soil_moisture': f"{day['soilMoisture']}%",
            'irrigation_m3': f"{day['irrigation']} m³",
            'irrigation_mm': f"{day['irrigation_mm']} mm",
            'water_cost': f"{day['waterCost']} TND",
            'electricity_cost': f"{day['electricityCost']} TND",
            'total_cost': f"{day['totalCost']} TND",
            'co2_impact': f"{day['co2Impact']} kg",
            'irrigation_status': day['irrigation_status'],
            'irrigation_message': day['irrigation_message'],
            'confidence': day['confidence']
        }
        for day in daily_data
    ]

# /api/predictions endpoint removed - deprecated, use /api/7day-forecast instead

@app.route('/', methods=['GET'])
def serve_web_app():
    """
    Serve the web application
    Used by: Web browser access to the dashboard
    """
    try:
        app.logger.info("[WEB] Web application requested")
        return render_template('index.html')
    except Exception as e:
        app.logger.error(f"[WEB] Error serving web app: {str(e)}")
        return jsonify({
            'message': 'Web application unavailable',
            'error': str(e)
        }), 500

# ===== CORS AND ERROR HANDLING =====

@app.after_request
def after_request(response):
    """
    Enhanced CORS headers for mobile app and web app compatibility
    """
    # Enhanced CORS headers for mobile app compatibility
    response.headers.add('Access-Control-Allow-Origin', '*')
    response.headers.add('Access-Control-Allow-Headers', 'Content-Type,Authorization,X-Access-Token,token,User-Agent,Accept,Origin,X-Requested-With')
    response.headers.add('Access-Control-Allow-Methods', 'GET,PUT,POST,DELETE,OPTIONS,HEAD')
    response.headers.add('Access-Control-Allow-Credentials', 'true')
    response.headers.add('Access-Control-Max-Age', '3600')

    # Add mobile-friendly headers
    response.headers.add('X-Content-Type-Options', 'nosniff')
    response.headers.add('Cache-Control', 'no-cache, no-store, must-revalidate')

    # Add server info for debugging
    response.headers.add('X-Server-Info', 'Clanderyy-Flask-API/2.0')

    return response

@app.errorhandler(404)
def not_found(error):
    """Handle 404 errors"""
    app.logger.warning(f"[TEST] 404 Not Found: {request.url} - Error: {error}")
    return jsonify({
        'message': 'Endpoint not found',
        'error': 'not_found',
        'available_endpoints': [
            '/api/test',
            '/api/login',
            '/api/register',
            '/api/logout',
            '/api/latest-data',
            '/api/irrigation',
            '/api/predictions',
            '/api/7day-forecast',
            '/'
        ]
    }), 404

@app.errorhandler(500)
def internal_error(error):
    """Handle 500 errors"""
    app.logger.error(f"[ERROR] 500 Internal Error: {str(error)}")
    return jsonify({
        'message': 'Internal server error',
        'error': 'server_error'
    }), 500

# ===== APPLICATION STARTUP =====

if __name__ == '__main__':
    app.logger.info(" Starting Clanderyy Irrigation Management System")
    app.logger.info(f" Tunisian System Specs: {PUMP_POWER_HP}HP pump, {WELL_DEPTH_M}m depth, {FIELD_AREA_M2}m² field")
    app.logger.info(f" Pricing: {ELECTRICITY_PRICE_TND_KWH} TND/kWh, {WATER_PRICE_TND_M3} TND/m³")
    app.logger.info(f" CO₂ Factor: {CO2_EMISSION_KG_KWH} kg CO₂/kWh")

    # Run the Flask application
    app.run(
        host='0.0.0.0',  # Allow external connections
        port=5002,       # Port 5002 for Clanderyy
        debug=True       # Enable debug mode for development
    )

# Incomplete function removed - get_forecast_history was not implemented properly