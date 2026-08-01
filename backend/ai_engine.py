import joblib
import numpy as np

# Load trained ML model at startup
model = joblib.load('vehicle_model.pkl')

def analyze_vehicle(engine_temp: float, rpm: float, battery_voltage: float, oil_pressure: float) -> dict:
    """Passes telemetry through the trained ML model and generates diagnostic details."""
    
    # 1. Run inference using the trained Random Forest model
    features = np.array([[engine_temp, rpm, battery_voltage, oil_pressure]])
    prediction_code = int(model.predict(features)[0])
    
    status_map = {0: "Healthy", 1: "Warning", 2: "Critical"}
    status = status_map.get(prediction_code, "Unknown")

    # 2. Identify specific issues and actionable recommendations
    issues = []
    recommendations = []

    if engine_temp > 105:
        issues.append("High Engine Temperature")
        recommendations.append("Check radiator coolant levels and thermostat function.")
        
    if battery_voltage < 12.0:
        issues.append("Low Battery Voltage")
        recommendations.append("Inspect alternator belt and clean battery terminals.")
        
    if oil_pressure < 25:
        issues.append("Low Oil Pressure")
        recommendations.append("Check oil level immediately to prevent engine wear.")

    if not issues:
        recommendations.append("All primary subsystems operating normally.")

    # 3. Calculate dynamic health score
    score = 100
    if engine_temp > 100: score -= 25
    if battery_voltage < 12.2: score -= 25
    if oil_pressure < 30: score -= 25
    health_score = max(0, score)

    return {
        "status": status,
        "health_score": health_score,
        "issues": issues,
        "recommendations": recommendations,
        "telemetry": {
            "engine_temp": engine_temp,
            "rpm": rpm,
            "battery_voltage": battery_voltage,
            "oil_pressure": oil_pressure
        }
    }