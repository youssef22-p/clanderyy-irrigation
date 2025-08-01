import numpy as np
import pandas as pd
from pymongo import MongoClient
import tensorflow as tf
from sklearn.preprocessing import MinMaxScaler
from datetime import datetime, timedelta

# === 1. Load your trained model ===
model = tf.keras.models.load_model(r"C:\Users\monia\Desktop\pfee code\pfe1.0\lstm_model.h5", compile=False)

# === 2. Connect to MongoDB ===
client = MongoClient("mongodb+srv://cherniyoussef22:Lqynt9BGKwrxFkxj@cluster0.xstcv3r.mongodb.net/?retryWrites=true&w=majority")
db = client["sample_weatherdata"]
collection = db["weather_timeseries"]

# === 3. Features used in training ===
features = [
    "Soil Heat Flux 2",
    "Absolute Humidity",
    "Relative Humidity",
    "Air Temperature", 
    "TDT 07 - Soil Temperature at 25cm",
    "Pluvio_Lag6",
    "TDT 07 - Volumetric Water Content at 25cm"
]

# === 4. Get latest records from MongoDB (you can adjust the number to match your model input shape) ===
data_cursor = collection.find().sort("timestamp", -1).limit(25)
data_list = list(data_cursor)[::-1]  # Reverse to chronological order

# === 5. Create DataFrame ===
df = pd.DataFrame(data_list)

# === 6. Select and clean the required features ===
df = df[features].apply(pd.to_numeric, errors='coerce')

# Fill or interpolate missing values if needed
if df.isnull().values.any():
    df = df.fillna(0)  # or df.interpolate()

# === 7. Scale the data ===
scaler = MinMaxScaler()
scaled_input = scaler.fit_transform(df[features])

# ✅ DO NOT exclude the last column — use all 7 features
X_input = np.expand_dims(scaled_input, axis=0)  # Shape: (1, 25, 7)

# === 8. Predict ===
predicted_scaled = model.predict(X_input)[0][0]

# === 9. Inverse scaling to get prediction in original scale ===
# Rebuild the last row using the predicted value
last_row = scaled_input[-1, :-1]
combined = np.append(last_row, predicted_scaled).reshape(1, -1)
predicted_original = scaler.inverse_transform(combined)[0, -1]

print(f"✅ Predicted Volumetric Water Content (25cm): {predicted_original:.4f}")

# === 10. Send prediction to MongoDB ===
# Create a new collection for predictions if it doesn't exist
predictions_collection = db["volumetric_water_predictions"]

# Get the current timestamp
current_time = datetime.now()

# Calculate the timestamp for 30 minutes into the future
prediction_time = current_time + timedelta(minutes=30)

# Create a document with the prediction and timestamp information
prediction_document = {
    "created_at": current_time,
    "prediction_for_time": prediction_time,
    "time_horizon": "30 minutes",
    "predicted_value": float(predicted_original),
    "feature_name": "TDT 07 - Volumetric Water Content at 25cm",
    "source_data_timestamp": data_list[-1].get("timestamp", current_time)  # Get timestamp from last record used
}

# Insert the prediction into MongoDB
result = predictions_collection.insert_one(prediction_document)

print(f"✅ Prediction for 30 minutes ahead saved to MongoDB with ID: {result.inserted_id}")