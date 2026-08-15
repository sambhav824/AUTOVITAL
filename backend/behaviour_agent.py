import os
import joblib


# =========================================================
# LOAD ALIGNMENT ML MODEL
# =========================================================

MODEL_PATH = os.path.join(
    os.path.dirname(__file__),
    "alignment_model.pkl"
)

try:
    alignment_model = joblib.load(MODEL_PATH)
    print("ALIGNMENT ML MODEL LOADED")
except Exception as error:
    alignment_model = None
    print(
        "WARNING: Alignment ML model could not be loaded:",
        error
    )


def analyze_behavior(
    speed_history,
    rpm_history,
    tire_pressure_history,
    steering_history,
    lateral_acceleration_history,
    yaw_rate_history,
    wheel_speed_history
):
    """
    Behaviour Agent

    Combines:

    1. Rule-based behaviour analysis
    2. Rule-based alignment analysis
    3. ML alignment prediction
    4. ML explanation layer
    """

    # ==================================================
    # 1. Need enough historical data
    # ==================================================

    minimum_history = min(
        len(speed_history),
        len(rpm_history),
        len(tire_pressure_history),
        len(steering_history),
        len(lateral_acceleration_history),
        len(yaw_rate_history),
        len(wheel_speed_history)
    )

    if minimum_history < 3:
        return {
            "overall_risk": 0,
            "risks": {},
            "warnings": [],
            "rule_alignment_risk": 0,
            "ml_alignment_probability": 0,
            "ml_alignment_prediction": "Insufficient data",
            "ml_analysis": {
                "prediction": "Insufficient data",
                "probability": 0,
                "confidence": "Low",
                "top_factors": []
            },
            "alignment_risk": 0,
            "alignment_status": "Insufficient data",
            "behavior_status": "Insufficient data"
        }

    risks = {}
    warnings = []

    # ==================================================
    # 2. Driving behaviour
    # ==================================================

    speed_changes = [
        abs(
            speed_history[i]
            - speed_history[i - 1]
        )
        for i in range(1, len(speed_history))
    ]

    average_speed_change = (
        sum(speed_changes)
        / len(speed_changes)
    )

    if average_speed_change > 30:

        risks["driving_pattern"] = 70

        warnings.append(
            "Frequent sudden speed changes detected"
        )

    elif average_speed_change > 15:

        risks["driving_pattern"] = 35

    else:

        risks["driving_pattern"] = 10

    # ==================================================
    # 3. RPM behaviour
    # ==================================================

    rpm_changes = [
        abs(
            rpm_history[i]
            - rpm_history[i - 1]
        )
        for i in range(1, len(rpm_history))
    ]

    average_rpm_change = (
        sum(rpm_changes)
        / len(rpm_changes)
    )

    if average_rpm_change > 1800:

        risks["rpm_behavior"] = 65

        warnings.append(
            "Unstable RPM behaviour detected"
        )

    elif average_rpm_change > 900:

        risks["rpm_behavior"] = 35

    else:

        risks["rpm_behavior"] = 10

    # ==================================================
    # 4. Tyre pressure behaviour
    # ==================================================

    tire_changes = [
        abs(
            tire_pressure_history[i]
            - tire_pressure_history[i - 1]
        )
        for i in range(1, len(tire_pressure_history))
    ]

    average_tire_change = (
        sum(tire_changes)
        / len(tire_changes)
    )

    if average_tire_change > 2:

        risks["tyre_behavior"] = 65

        warnings.append(
            "Unusual tyre pressure variation detected"
        )

    elif average_tire_change > 0.8:

        risks["tyre_behavior"] = 35

    else:

        risks["tyre_behavior"] = 10

    # ==================================================
    # 5. Steering behaviour
    # ==================================================

    steering_changes = [
        abs(
            steering_history[i]
            - steering_history[i - 1]
        )
        for i in range(1, len(steering_history))
    ]

    average_steering_change = (
        sum(steering_changes)
        / len(steering_changes)
    )

    if average_steering_change > 5:

        risks["steering_behavior"] = 70

        warnings.append(
            "Frequent steering corrections detected"
        )

    elif average_steering_change > 2.5:

        risks["steering_behavior"] = 40

    else:

        risks["steering_behavior"] = 10

    # ==================================================
    # 6. Lateral acceleration behaviour
    # ==================================================

    lateral_values = [
        abs(value)
        for value in lateral_acceleration_history
    ]

    average_lateral = (
        sum(lateral_values)
        / len(lateral_values)
    )

    if average_lateral > 2:

        risks["lateral_behavior"] = 70

        warnings.append(
            "Unusual lateral vehicle movement detected"
        )

    elif average_lateral > 1:

        risks["lateral_behavior"] = 35

    else:

        risks["lateral_behavior"] = 10

    # ==================================================
    # 7. Yaw behaviour
    # ==================================================

    yaw_values = [
        abs(value)
        for value in yaw_rate_history
    ]

    average_yaw = (
        sum(yaw_values)
        / len(yaw_values)
    )

    if average_yaw > 3:

        risks["yaw_behavior"] = 70

        warnings.append(
            "Unusual vehicle rotation behaviour detected"
        )

    elif average_yaw > 1.5:

        risks["yaw_behavior"] = 35

    else:

        risks["yaw_behavior"] = 10

    # ==================================================
    # 8. Wheel-speed behaviour
    # ==================================================

    wheel_differences = []

    for wheels in wheel_speed_history:

        difference = (
            max(wheels)
            - min(wheels)
        )

        wheel_differences.append(
            difference
        )

    average_wheel_difference = (
        sum(wheel_differences)
        / len(wheel_differences)
    )

    if average_wheel_difference > 5:

        risks["wheel_speed_behavior"] = 70

        warnings.append(
            "Abnormal wheel-speed difference detected"
        )

    elif average_wheel_difference > 2:

        risks["wheel_speed_behavior"] = 35

    else:

        risks["wheel_speed_behavior"] = 10

    # ==================================================
    # 9. RULE-BASED ALIGNMENT ANALYSIS
    # ==================================================

    rule_alignment_risk = 10
    alignment_signals = 0

    if risks["steering_behavior"] >= 40:
        alignment_signals += 1

    if risks["lateral_behavior"] >= 35:
        alignment_signals += 1

    if risks["yaw_behavior"] >= 35:
        alignment_signals += 1

    if risks["wheel_speed_behavior"] >= 35:
        alignment_signals += 1

    if risks["tyre_behavior"] >= 35:
        alignment_signals += 1

    if alignment_signals >= 4:

        rule_alignment_risk = 85

        warnings.append(
            "Multiple vehicle behaviour patterns "
            "indicate possible wheel alignment abnormality"
        )

    elif alignment_signals >= 3:

        rule_alignment_risk = 65

        warnings.append(
            "Vehicle behaviour shows possible "
            "alignment abnormality"
        )

    elif alignment_signals >= 2:

        rule_alignment_risk = 40

    # ==================================================
    # 10. LATEST ML FEATURES
    # ==================================================

    latest_speed = speed_history[-1]
    latest_rpm = rpm_history[-1]
    latest_tire_pressure = tire_pressure_history[-1]

    latest_steering = abs(
        steering_history[-1]
    )

    latest_lateral = abs(
        lateral_acceleration_history[-1]
    )

    latest_yaw = abs(
        yaw_rate_history[-1]
    )

    latest_wheels = wheel_speed_history[-1]

    latest_wheel_difference = (
        max(latest_wheels)
        - min(latest_wheels)
    )

    # ==================================================
    # 11. ML ALIGNMENT PREDICTION
    # ==================================================

    ml_alignment_probability = 0.0
    ml_alignment_prediction = "Model unavailable"

    if alignment_model is not None:

        try:

            ml_features = [[
                latest_speed,
                latest_rpm,
                latest_tire_pressure,
                latest_steering,
                latest_lateral,
                latest_yaw,
                latest_wheel_difference
            ]]

            ml_prediction = alignment_model.predict(
                ml_features
            )[0]

            ml_probability = (
                alignment_model
                .predict_proba(
                    ml_features
                )[0][1]
            )

            ml_alignment_probability = round(
                float(ml_probability) * 100,
                2
            )

            if ml_prediction == 1:

                ml_alignment_prediction = (
                    "Alignment Issue"
                )

            else:

                ml_alignment_prediction = (
                    "Normal"
                )

        except Exception as error:

            print(
                "ML alignment prediction error:",
                error
            )

            ml_alignment_prediction = (
                "Prediction unavailable"
            )

    # ==================================================
    # 12. ML CONFIDENCE
    # ==================================================

    if ml_alignment_probability >= 90:

        ml_confidence = "Very High"

    elif ml_alignment_probability >= 75:

        ml_confidence = "High"

    elif ml_alignment_probability >= 60:

        ml_confidence = "Moderate"

    else:

        ml_confidence = "Low"

    # ==================================================
    # 13. ML EXPLANATION / TOP FACTORS
    # ==================================================

    factor_scores = {

        "High yaw behaviour":
            latest_yaw,

        "High lateral acceleration":
            latest_lateral,

        "Abnormal tyre pressure":
            abs(
                latest_tire_pressure - 32.5
            ),

        "High wheel-speed difference":
            latest_wheel_difference,

        "Frequent steering correction":
            latest_steering
    }

    # Sort strongest factors first

    sorted_factors = sorted(
        factor_scores.items(),
        key=lambda item: item[1],
        reverse=True
    )

    top_factors = [
        factor
        for factor, value in sorted_factors[:4]
        if value > 0
    ]

    # ==================================================
    # 14. ML WARNING
    # ==================================================

    if (
        ml_alignment_prediction
        == "Alignment Issue"
        and ml_alignment_probability >= 70
    ):

        warnings.append(
            "ML model predicts a possible "
            "wheel alignment issue"
        )

    # ==================================================
    # 15. HYBRID ALIGNMENT RISK
    # ==================================================

    hybrid_alignment_risk = round(
        (
            rule_alignment_risk * 0.50
            +
            ml_alignment_probability * 0.50
        )
    )

    hybrid_alignment_risk = max(
        0,
        min(
            100,
            hybrid_alignment_risk
        )
    )

    # ==================================================
    # 16. ALIGNMENT STATUS
    # ==================================================

    if hybrid_alignment_risk >= 70:

        alignment_status = "High Risk"

    elif hybrid_alignment_risk >= 40:

        alignment_status = "Moderate Risk"

    else:

        alignment_status = "Low Risk"

    # ==================================================
    # 17. OVERALL BEHAVIOUR RISK
    # ==================================================

    overall_risk = round(
        sum(risks.values())
        / len(risks)
    )

    # ==================================================
    # 18. BEHAVIOUR STATUS
    # ==================================================

    if overall_risk >= 50:

        behavior_status = "Abnormal"

    elif overall_risk >= 30:

        behavior_status = "Warning"

    else:

        behavior_status = "Normal"

    # ==================================================
    # 19. FINAL RESULT
    # ==================================================

    return {

        "overall_risk":
            overall_risk,

        "risks":
            risks,

        "warnings":
            list(
                dict.fromkeys(
                    warnings
                )
            ),

        "behavior_status":
            behavior_status,

        # Rule-based result
        "rule_alignment_risk":
            rule_alignment_risk,

        # ML result
        "ml_alignment_probability":
            ml_alignment_probability,

        "ml_alignment_prediction":
            ml_alignment_prediction,

        # ML explanation
        "ml_analysis": {

            "prediction":
                ml_alignment_prediction,

            "probability":
                ml_alignment_probability,

            "confidence":
                ml_confidence,

            "top_factors":
                top_factors
        },

        # Hybrid result
        "alignment_risk":
            hybrid_alignment_risk,

        "alignment_status":
            alignment_status
    }