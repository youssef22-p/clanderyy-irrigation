import pandas as pd
import time
from pymongo import MongoClient
from datetime import datetime
from zoneinfo import ZoneInfo 
# Load your CSV
df = pd.read_csv("pfe_with_pluvio_lag6.csv")

# MongoDB connection
client = MongoClient("mongodb+srv://cherniyoussef22:Lqynt9BGKwrxFkxj@cluster0.xstcv3r.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0")
db = client["sample_weatherdata"]
ts_collection = db["weather_timeseries"]

# Send each row every 30 minutes
for index, row in df.iterrows():
    now_utc_plus1 = datetime.now(ZoneInfo("Africa/Tunis"))
    document = {
        "timestamp": now_utc_plus1,
        "metadata": {
            "sensor": "FST-SENSOR-001"
        },
        "Soil Heat Flux 2": row["Soil Heat Flux 2"],
        "Absolute Humidity": row["Absolute Humidity"],
        "Relative Humidity": row["Relative Humidity"],
        "Air Temperature": row["Air Temperature"],
        "TDT 07 - Soil Temperature at 25cm": row["TDT 07 - Soil Temperature at 25cm"],
        "TDT 07 - Volumetric Water Content at 25cm": row["TDT 07 - Volumetric Water Content at 25cm"],
        "Pluvio_Lag6": row["Pluvio_Lag6"],
        "predicted": False
    }

    ts_collection.insert_one(document)

    print(f"✅ Sent row {index} at {now_utc_plus1}")
    time.sleep(20)  # 30 minutes
