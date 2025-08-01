import numpy as np
import pandas as pd
from pymongo import MongoClient
import tensorflow as tf
from sklearn.preprocessing import MinMaxScaler
from datetime import datetime, timedelta
import time
import traceback

# === Constants ===
MODEL_PATH = "/home/pi/my_lstm_model"  # Update with your actual model path
MONGO_URI = "mongodb+srv://cherniyoussef22:Lqynt9BGKwrxFkxj@cluster0.xstcv3r.mongodb.net/?retryWrites=true&w=majority"
DB_NAME = "sample_weatherdata"
COLLECTION_NAME = "weather_timeseries"
PREDICTION_COLLECTION = "volumetric_water_predictions"

FEATURES = [
    "Soil Heat Flux 2",
    "Absolute Humidity",
    "Relative Humidity",
    "Air Temperature", 
    "TDT 07 - Soil Temperature at 25cm",
    "Pluvio_Lag6",
    "TDT 07 - Volumetric Water Content at 25cm"
]

def load_model():
    print("📦 Loading LSTM model...")
    return tf.keras.models.load_model(r"C:\Users\monia\Desktop\pfee code\pfe1.0\lstm_model.h5", compile=False)

def connect_mongo():
    print("🔌 Connecting to MongoDB...")
    client = MongoClient(MONGO_URI)
    db = client[DB_NAME]
    return db[COLLECTION_NAME], db[PREDICTION_COLLECTION]

def fetch_latest_data(collection):
    print("📥 Fetching latest 25 records...")
    data_cursor = collection.find().sort("timestamp", -1).limit(25)
    data_list = list(data_cursor)[::-1]  # Reverse to chronological order
    return data_list

def preprocess_data(data_list):
    df = pd.DataFrame(data_list)
    df = df[FEATURES].apply(pd.to_numeric, errors='coerce')

    if df.isnull().values.any():
        print("⚠️ Missing values found. Filling with zeros.")
        df = df.fillna(0)

    scaler = MinMaxScaler()
    scaled_input = scaler.fit_transform(df[FEATURES])
    X_input = np.expand_dims(scaled_input, axis=0)  # Shape: (1, 25, 7)
    return X_input, scaler, scaled_input

def predict(model, X_input, scaler, scaled_input):
    print("🔮 Making predictions for next 7 periods...")
    predictions = []
    current_input = X_input.copy()
    
    for i in range(7):
        # Predict next value
        predicted_scaled = model.predict(current_input)[0][0]
        
        # Convert to original scale
        last_row = current_input[0, -1, :-1]
        combined = np.append(last_row, predicted_scaled).reshape(1, -1)
        predicted_original = scaler.inverse_transform(combined)[0, -1]
        predictions.append(predicted_original)
        
        # Update input for next prediction by shifting window
        # Remove oldest timestep and add new prediction
        new_row = current_input[0, -1].copy()
        new_row[-1] = predicted_scaled  # Set last feature to predicted value
        current_input = np.roll(current_input, -1, axis=1)
        current_input[0, -1] = new_row
    
    return predictions

def save_prediction(predictions_collection, predicted_values, source_timestamp):
    current_time = datetime.now()
    
    # Create a single document with all 7 predictions
    prediction_document = {
        "created_at": current_time,
        "source_data_timestamp": source_timestamp,
        "feature_name": "TDT 07 - Volumetric Water Content at 25cm",
        "predictions": {}
    }
    
    # Add each prediction with its time horizon
    for i, predicted_value in enumerate(predicted_values):
        minutes = (i+1) * 30
        prediction_time = current_time + timedelta(minutes=minutes)
        
        prediction_document["predictions"][f"{minutes}_minutes"] = {
            "prediction_for_time": prediction_time,
            "predicted_value": float(predicted_value)
        }
    
    # Insert the single document with all predictions
    result = predictions_collection.insert_one(prediction_document)
    print(f"✅ All 7 predictions saved to MongoDB with ID: {result.inserted_id}")

def main():
    print("🚀 Starting one-time prediction process...")
    model = load_model()
    collection, predictions_collection = connect_mongo()

    try:
        data_list = fetch_latest_data(collection)
        if len(data_list) < 25:
            print("❌ Not enough data (need 25 records). Exiting...")
            return
        
        X_input, scaler, scaled_input = preprocess_data(data_list)
        predicted_values = predict(model, X_input, scaler, scaled_input)
        source_timestamp = data_list[-1].get("timestamp", datetime.now())
        
        # Print predictions to console
        print("\n📊 Prediction Results:")
        print("=" * 50)
        current_time = datetime.now()
        for i, value in enumerate(predicted_values):
            minutes = (i+1) * 30
            prediction_time = current_time + timedelta(minutes=minutes)
            print(f"📈 {minutes} minutes ahead ({prediction_time.strftime('%H:%M:%S')}): {value:.6f}")
        print("=" * 50)
        
        # Save to database
        save_prediction(predictions_collection, predicted_values, source_timestamp)
        print("✅ Prediction process completed successfully!")
        
    except Exception as e:
        print("❌ Error during prediction process:")
        traceback.print_exc()

if __name__ == "__main__":
    main()
