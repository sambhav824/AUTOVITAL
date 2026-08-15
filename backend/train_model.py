import pandas as pd
import numpy as np
import joblib

from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import (
    accuracy_score,
    classification_report,
    confusion_matrix
)


# =========================================================
# MODEL 1 — EXISTING VEHICLE HEALTH MODEL
# =========================================================

print("\n========================================")
print("MODEL 1: VEHICLE HEALTH MODEL")
print("========================================")

np.random.seed(42)

data = {
    "engine_temp": np.random.uniform(70, 120, 1000),
    "rpm": np.random.uniform(1000, 6000, 1000),
    "battery_voltage": np.random.uniform(10.5, 14.5, 1000),
    "oil_pressure": np.random.uniform(15, 60, 1000)
}

df = pd.DataFrame(data)


def assign_status(row):

    if (
        row["engine_temp"] > 110
        or row["oil_pressure"] < 20
        or row["battery_voltage"] < 11.5
    ):
        return 2

    elif (
        row["engine_temp"] > 100
        or row["oil_pressure"] < 30
        or row["battery_voltage"] < 12.2
    ):
        return 1

    else:
        return 0


df["status"] = df.apply(
    assign_status,
    axis=1
)


X = df.drop(
    "status",
    axis=1
)

y = df["status"]


X_train, X_test, y_train, y_test = train_test_split(
    X,
    y,
    test_size=0.2,
    random_state=42,
    stratify=y
)


health_model = RandomForestClassifier(
    n_estimators=150,
    random_state=42
)


health_model.fit(
    X_train,
    y_train
)


health_predictions = health_model.predict(
    X_test
)


health_accuracy = accuracy_score(
    y_test,
    health_predictions
)


print(
    f"Vehicle health accuracy: "
    f"{health_accuracy * 100:.2f}%"
)


joblib.dump(
    health_model,
    "vehicle_model.pkl"
)


print(
    "Saved: vehicle_model.pkl"
)


# =========================================================
# MODEL 2 — ALIGNMENT ML MODEL
# =========================================================

print("\n========================================")
print("MODEL 2: ALIGNMENT ML MODEL")
print("========================================")


ALIGNMENT_DATA = "alignment_training_data.csv"


alignment_df = pd.read_csv(
    ALIGNMENT_DATA
)


print(
    f"Alignment dataset: "
    f"{len(alignment_df)} samples"
)


# =========================================================
# Feature engineering
# =========================================================

alignment_df[
    "absolute_steering_angle"
] = alignment_df[
    "steering_angle"
].abs()


alignment_df[
    "absolute_lateral_acceleration"
] = alignment_df[
    "lateral_acceleration"
].abs()


alignment_df[
    "absolute_yaw_rate"
] = alignment_df[
    "yaw_rate"
].abs()


# =========================================================
# Alignment features
# =========================================================

alignment_features = [

    "speed",

    "rpm",

    "tire_pressure",

    "absolute_steering_angle",

    "absolute_lateral_acceleration",

    "absolute_yaw_rate",

    "wheel_speed_difference"
]


X_alignment = alignment_df[
    alignment_features
]

y_alignment = alignment_df[
    "alignment_label"
]


# =========================================================
# Train / test split
# =========================================================

X_train, X_test, y_train, y_test = train_test_split(

    X_alignment,

    y_alignment,

    test_size=0.20,

    random_state=42,

    stratify=y_alignment
)


# =========================================================
# Random Forest
# =========================================================

alignment_model = RandomForestClassifier(

    n_estimators=200,

    max_depth=8,

    random_state=42,

    class_weight="balanced"
)


print(
    "Training alignment model..."
)


alignment_model.fit(

    X_train,

    y_train
)


# =========================================================
# Evaluate
# =========================================================

alignment_predictions = alignment_model.predict(
    X_test
)


alignment_accuracy = accuracy_score(
    y_test,
    alignment_predictions
)


print("\n========================================")
print("ALIGNMENT MODEL RESULTS")
print("========================================")


print(
    f"Alignment accuracy: "
    f"{alignment_accuracy * 100:.2f}%"
)


print("\nClassification Report:")

print(
    classification_report(
        y_test,
        alignment_predictions,
        target_names=[
            "Normal",
            "Alignment Issue"
        ]
    )
)


print("\nConfusion Matrix:")

print(
    confusion_matrix(
        y_test,
        alignment_predictions
    )
)


# =========================================================
# Feature importance
# =========================================================

importance = pd.DataFrame({

    "feature": alignment_features,

    "importance":
        alignment_model.feature_importances_

})


importance = importance.sort_values(

    by="importance",

    ascending=False
)


print("\n========================================")
print("ALIGNMENT FEATURE IMPORTANCE")
print("========================================")


print(
    importance.to_string(
        index=False
    )
)


# =========================================================
# Save alignment model
# =========================================================

joblib.dump(

    alignment_model,

    "alignment_model.pkl"
)


print("\nSaved: alignment_model.pkl")


print("\n========================================")
print("ALL ML MODELS TRAINED")
print("========================================")

print(
    "vehicle_model.pkl       → Vehicle health"
)

print(
    "alignment_model.pkl     → Alignment prediction"
)