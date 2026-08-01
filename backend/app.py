from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from ai_engine import analyze_vehicle
import random

app = FastAPI(title="AI Vehicle Health Tracker API")

# Enable CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Request model for POST /predict
class TelemetryData(BaseModel):
    engine_temp: float
    rpm: float
    battery_voltage: float
    oil_pressure: float


@app.get("/")
def root():
    return {"status": "AI Engine API operational"}


# Live vehicle data for dashboard
@app.get("/vehicle")
def get_vehicle():

    # Generate realistic live sensor values
    engine_temp = round(random.uniform(80, 115), 1)
    rpm = random.randint(900, 4500)
    battery_voltage = round(random.uniform(11.5, 13.8), 1)
    oil_pressure = random.randint(20, 55)

    fuel_level = random.randint(35, 100)
    oil_level = random.randint(70, 100)
    coolant_temperature = engine_temp + random.randint(-3, 3)
    speed = random.randint(0, 120)

    # AI Prediction
    report = analyze_vehicle(
        engine_temp=engine_temp,
        rpm=rpm,
        battery_voltage=battery_voltage,
        oil_pressure=oil_pressure
    )

    return {
        "engine_temperature": engine_temp,
        "battery_voltage": battery_voltage,
        "rpm": rpm,
        "fuel_level": fuel_level,
        "oil_level": oil_level,
        "coolant_temperature": coolant_temperature,
        "speed": speed,
        "health": report["status"],
        "health_score": report["health_score"],
        "recommendations": report["recommendations"],
        "issues": report["issues"]
    }


# Custom prediction endpoint
@app.post("/predict")
def predict_health(data: TelemetryData):

    report = analyze_vehicle(
        engine_temp=data.engine_temp,
        rpm=data.rpm,
        battery_voltage=data.battery_voltage,
        oil_pressure=data.oil_pressure
    )

    return report