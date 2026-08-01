import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier
import joblib

print("1. Generating synthetic vehicle data...")
# Create 1000 rows of random sensor data
np.random.seed(42)
data = {
    "engine_temp": np.random.uniform(70, 120, 1000), # 70C to 120C
    "rpm": np.random.uniform(1000, 6000, 1000),      # 1000 to 6000 RPM
    "battery_voltage": np.random.uniform(10.5, 14.5, 1000), # 10.5V to 14.5V
    "oil_pressure": np.random.uniform(15, 60, 1000)  # 15 PSI to 60 PSI
}
df = pd.DataFrame(data)

# Define the rules for Healthy (0), Warning (1), and Critical (2)
def assign_status(row):
    if row['engine_temp'] > 110 or row['oil_pressure'] < 20 or row['battery_voltage'] < 11.5:
        return 2  # Critical
    elif row['engine_temp'] > 100 or row['oil_pressure'] < 30 or row['battery_voltage'] < 12.2:
        return 1  # Warning
    else:
        return 0  # Healthy

df['status'] = df.apply(assign_status, axis=1)

print("2. Splitting data into training and testing sets...")
X = df.drop('status', axis=1) # Features (Sensors)
y = df['status']              # Target (0, 1, or 2)

X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

print("3. Training the Random Forest AI Model...")
model = RandomForestClassifier(n_estimators=100, random_state=42)
model.fit(X_train, y_train)

# Test accuracy
accuracy = model.score(X_test, y_test)
print(f"Model trained successfully! Accuracy: {accuracy * 100:.2f}%")

print("4. Saving the model to vehicle_model.pkl...")
joblib.dump(model, 'vehicle_model.pkl')
print("Done. You can now load this model in FastAPI.")