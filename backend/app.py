from fastapi import FastAPI, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from ai_engine import analyze_vehicle
from sensor_agent import analyze_sensors
from behaviour_agent import analyze_behavior
from fusion_agent import analyze_fusion
from telemetry_logger import save_telemetry

import random


app = FastAPI(title="AI Vehicle Health Tracker API")


# =========================================================
# VEHICLE BEHAVIOUR HISTORY
# =========================================================

speed_history = []
rpm_history = []
tire_pressure_history = []

steering_history = []
lateral_acceleration_history = []
yaw_rate_history = []
wheel_speed_history = []


# =========================================================
# CORS
# =========================================================

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# =========================================================
# REQUEST MODEL
# =========================================================

class TelemetryData(BaseModel):
    engine_temp: float
    rpm: float
    battery_voltage: float
    oil_pressure: float


# =========================================================
# ROOT
# =========================================================

@app.get("/")
def root():
    return {
        "status": "AI Engine API operational"
    }


# =========================================================
# LIVE VEHICLE DATA
# =========================================================

@app.get("/vehicle")
def get_vehicle(
    vehicle_type: str = Query("PETROL")
):

    # =====================================================
    # NORMALIZE VEHICLE TYPE
    # =====================================================

    vehicle_type = str(
        vehicle_type
    ).strip().upper()

    if vehicle_type in [
        "ELECTRIC",
        "ELECTRIC VEHICLE",
        "BEV"
    ]:
        vehicle_type = "EV"

    elif "DIESEL" in vehicle_type:
        vehicle_type = "DIESEL"

    else:
        vehicle_type = "PETROL"


    # =====================================================
    # COMMON VEHICLE DYNAMICS
    # =====================================================

    speed = random.randint(
        0,
        140 if vehicle_type == "EV" else 120
    )

    tire_pressure = round(
        random.uniform(26, 36),
        1
    )

    steering_angle = round(
        random.uniform(-8, 8),
        2
    )

    lateral_acceleration = round(
        random.uniform(-2.5, 2.5),
        2
    )

    yaw_rate = round(
        random.uniform(-4, 4),
        2
    )


    # =====================================================
    # WHEEL SPEEDS
    # =====================================================

    front_left_speed = round(
        speed + random.uniform(-2, 2),
        2
    )

    front_right_speed = round(
        speed + random.uniform(-2, 2),
        2
    )

    rear_left_speed = round(
        speed + random.uniform(-2, 2),
        2
    )

    rear_right_speed = round(
        speed + random.uniform(-2, 2),
        2
    )


    # =====================================================
    # =====================================================
    # EV VEHICLE
    # =====================================================
    # =====================================================

    if vehicle_type == "EV":

        # -------------------------------------------------
        # EV BATTERY
        # -------------------------------------------------

        battery_soc = random.randint(
            30,
            98
        )

        battery_voltage = round(
            random.uniform(350, 420),
            1
        )

        battery_temperature = round(
            random.uniform(22, 48),
            1
        )

        battery_health = round(
            random.uniform(90, 99),
            1
        )


        # -------------------------------------------------
        # ELECTRIC MOTOR
        # -------------------------------------------------

        motor_temperature = round(
            random.uniform(35, 90),
            1
        )

        motor_rpm = random.randint(
            800,
            9000
        )


        # -------------------------------------------------
        # EV OPERATING DATA
        # -------------------------------------------------

        charging_status = random.choice([
            "Charging",
            "Not Charging"
        ])

        regenerative_braking = random.randint(
            20,
            95
        )

        estimated_range = round(
            battery_soc *
            random.uniform(
                3.2,
                4.5
            )
        )


        # -------------------------------------------------
        # VEHICLE-SPECIFIC SENSOR AGENT
        # -------------------------------------------------

        sensor_report = analyze_sensors(
            vehicle_type="EV",
            battery_soc=battery_soc,
            battery_voltage=battery_voltage,
            battery_temperature=battery_temperature,
            battery_health=battery_health,
            motor_temperature=motor_temperature,
            motor_rpm=motor_rpm,
            tire_pressure=tire_pressure
        )


        # -------------------------------------------------
        # BEHAVIOUR HISTORY
        # -------------------------------------------------

        speed_history.append(speed)

        rpm_history.append(motor_rpm)

        tire_pressure_history.append(
            tire_pressure
        )

        steering_history.append(
            steering_angle
        )

        lateral_acceleration_history.append(
            lateral_acceleration
        )

        yaw_rate_history.append(
            yaw_rate
        )

        wheel_speed_history.append([

            front_left_speed,

            front_right_speed,

            rear_left_speed,

            rear_right_speed
        ])


        # -------------------------------------------------
        # LIMIT HISTORY
        # -------------------------------------------------

        histories = [

            speed_history,

            rpm_history,

            tire_pressure_history,

            steering_history,

            lateral_acceleration_history,

            yaw_rate_history,

            wheel_speed_history
        ]


        for history in histories:

            if len(history) > 10:
                history.pop(0)


        # -------------------------------------------------
        # BEHAVIOUR AGENT
        # -------------------------------------------------

        behavior_report = analyze_behavior(

            speed_history=
                speed_history,

            rpm_history=
                rpm_history,

            tire_pressure_history=
                tire_pressure_history,

            steering_history=
                steering_history,

            lateral_acceleration_history=
                lateral_acceleration_history,

            yaw_rate_history=
                yaw_rate_history,

            wheel_speed_history=
                wheel_speed_history
        )


        # -------------------------------------------------
        # EV AI ENGINE
        # -------------------------------------------------

        ev_risk = 0

        ev_issues = []

        ev_recommendations = []


        if battery_temperature >= 45:

            ev_risk += 30

            ev_issues.append(
                "High Battery Temperature"
            )

            ev_recommendations.append(
                "Inspect battery thermal management system."
            )


        if battery_voltage < 350:

            ev_risk += 30

            ev_issues.append(
                "Low Battery Pack Voltage"
            )

            ev_recommendations.append(
                "Inspect high-voltage battery system."
            )


        if battery_soc < 20:

            ev_risk += 20

            ev_issues.append(
                "Low Battery Charge"
            )

            ev_recommendations.append(
                "Recharge the vehicle soon."
            )


        if motor_temperature >= 90:

            ev_risk += 25

            ev_issues.append(
                "High Motor Temperature"
            )

            ev_recommendations.append(
                "Inspect electric motor cooling system."
            )


        ev_risk = min(
            100,
            ev_risk
        )


        health_score = max(
            0,
            100 - ev_risk
        )


        # -------------------------------------------------
        # EV HEALTH STATUS
        # -------------------------------------------------
        # Keep displayed status consistent with health score.
        #
        # 75-100  -> Healthy
        # 50-74   -> Warning
        # 0-49    -> Critical
        # -------------------------------------------------

        if health_score >= 75:
            health_status = "Healthy"

        elif health_score >= 50:
            health_status = "Warning"

        else:
            health_status = "Critical"


        if not ev_recommendations:

            ev_recommendations.append(
                "EV primary systems are operating normally."
            )


        report = {

            "status":
                health_status,

            "health_score":
                health_score,

            "recommendations":
                ev_recommendations,

            "issues":
                ev_issues
        }


        # -------------------------------------------------
        # FUSION AGENT
        # -------------------------------------------------

        fusion_report = analyze_fusion(

            ai_report=
                report,

            sensor_report=
                sensor_report,

            behavior_report=
                behavior_report
        )


        # -------------------------------------------------
        # EV RESPONSE
        # -------------------------------------------------

        vehicle_data = {

            "vehicle_type":
                "EV",

            # EV battery
            "battery_soc":
                battery_soc,

            "battery_voltage":
                battery_voltage,

            "battery_temperature":
                battery_temperature,

            "battery_health":
                battery_health,


            # EV motor
            "motor_temperature":
                motor_temperature,

            "motor_rpm":
                motor_rpm,


            # EV operation
            "charging_status":
                charging_status,

            "regenerative_braking":
                regenerative_braking,

            "estimated_range":
                estimated_range,


            # Common
            "speed":
                speed,

            "tire_pressure":
                tire_pressure,

            "steering_angle":
                steering_angle,

            "lateral_acceleration":
                lateral_acceleration,

            "yaw_rate":
                yaw_rate,


            # Wheels
            "wheel_speeds": {

                "front_left":
                    front_left_speed,

                "front_right":
                    front_right_speed,

                "rear_left":
                    rear_left_speed,

                "rear_right":
                    rear_right_speed
            },


            # AI
            "health":
                report["status"],

            "health_score":
                report["health_score"],

            "recommendations":
                report["recommendations"],

            "issues":
                report["issues"],


            # Agents
            "sensor_analysis":
                sensor_report,

            "behavior_analysis":
                behavior_report,

            "fusion_analysis":
                fusion_report
        }


        # -------------------------------------------------
        # SAVE TELEMETRY
        # -------------------------------------------------

        try:

            save_telemetry(
                vehicle_data
            )

            print(
                "EV TELEMETRY SAVED SUCCESSFULLY"
            )

        except Exception as error:

            print(
                "TELEMETRY SAVE ERROR:",
                error
            )


        print(
            "\nEV TELEMETRY:",
            vehicle_data
        )


        return vehicle_data


    # =====================================================
    # =====================================================
    # PETROL / DIESEL VEHICLE
    # =====================================================
    # =====================================================

    if vehicle_type == "DIESEL":

        # Diesel-specific simulated operating ranges
        engine_temp = round(
            random.uniform(82, 110),
            1
        )

        rpm = random.randint(
            700,
            4000
        )

        battery_voltage = round(
            random.uniform(11.8, 14.0),
            1
        )

        oil_pressure = random.randint(
            25,
            60
        )

        fuel_level = random.randint(
            35,
            100
        )

        oil_level = random.randint(
            25,
            100
        )

    else:

        # Petrol-specific simulated operating ranges
        engine_temp = round(
            random.uniform(80, 115),
            1
        )

        rpm = random.randint(
            900,
            4500
        )

        battery_voltage = round(
            random.uniform(11.5, 13.8),
            1
        )

        oil_pressure = random.randint(
            20,
            55
        )

        fuel_level = random.randint(
            35,
            100
        )

        oil_level = random.randint(
            20,
            100
        )

    coolant_temperature = (
        engine_temp
        + random.randint(-3, 3)
    )


    # =====================================================
    # STORE ICE HISTORY
    # =====================================================

    speed_history.append(
        speed
    )

    rpm_history.append(
        rpm
    )

    tire_pressure_history.append(
        tire_pressure
    )

    steering_history.append(
        steering_angle
    )

    lateral_acceleration_history.append(
        lateral_acceleration
    )

    yaw_rate_history.append(
        yaw_rate
    )

    wheel_speed_history.append([

        front_left_speed,

        front_right_speed,

        rear_left_speed,

        rear_right_speed
    ])


    # =====================================================
    # KEEP LAST 10
    # =====================================================

    histories = [

        speed_history,

        rpm_history,

        tire_pressure_history,

        steering_history,

        lateral_acceleration_history,

        yaw_rate_history,

        wheel_speed_history
    ]


    for history in histories:

        if len(history) > 10:
            history.pop(0)


    # =====================================================
    # BEHAVIOUR AGENT
    # =====================================================

    behavior_report = analyze_behavior(

        speed_history=
            speed_history,

        rpm_history=
            rpm_history,

        tire_pressure_history=
            tire_pressure_history,

        steering_history=
            steering_history,

        lateral_acceleration_history=
            lateral_acceleration_history,

        yaw_rate_history=
            yaw_rate_history,

        wheel_speed_history=
            wheel_speed_history
    )


    # =====================================================
    # SENSOR AGENT
    # =====================================================

    sensor_report = analyze_sensors(

        vehicle_type=
            vehicle_type,

        engine_temp=
            engine_temp,

        rpm=
            rpm,

        battery_voltage=
            battery_voltage,

        oil_pressure=
            oil_pressure,

        oil_level=
            oil_level,

        tire_pressure=
            tire_pressure
    )


    # =====================================================
    # AI ENGINE
    # =====================================================

    report = analyze_vehicle(

        engine_temp=
            engine_temp,

        rpm=
            rpm,

        battery_voltage=
            battery_voltage,

        oil_pressure=
            oil_pressure
    )


    # =====================================================
    # FUSION AGENT
    # =====================================================

    fusion_report = analyze_fusion(

        ai_report=
            report,

        sensor_report=
            sensor_report,

        behavior_report=
            behavior_report
    )


    # =====================================================
    # DEBUG
    # =====================================================

    print(
        "SENSOR AGENT:",
        sensor_report
    )

    print(
        "BEHAVIOUR AGENT:",
        behavior_report
    )

    print(
        "FUSION AGENT:",
        fusion_report
    )


    # =====================================================
    # VEHICLE RESPONSE
    # =====================================================

    vehicle_data = {

        "vehicle_type":
            vehicle_type,

        "engine_temperature":
            engine_temp,

        "battery_voltage":
            battery_voltage,

        "rpm":
            rpm,

        "fuel_level":
            fuel_level,

        "oil_level":
            oil_level,

        "coolant_temperature":
            coolant_temperature,

        "speed":
            speed,

        "tire_pressure":
            tire_pressure,


        "steering_angle":
            steering_angle,

        "lateral_acceleration":
            lateral_acceleration,

        "yaw_rate":
            yaw_rate,


        "wheel_speeds": {

            "front_left":
                front_left_speed,

            "front_right":
                front_right_speed,

            "rear_left":
                rear_left_speed,

            "rear_right":
                rear_right_speed
        },


        "health":
            report["status"],

        "health_score":
            report["health_score"],

        "recommendations":
            report["recommendations"],

        "issues":
            report["issues"],


        "sensor_analysis":
            sensor_report,

        "behavior_analysis":
            behavior_report,

        "fusion_analysis":
            fusion_report
    }


    # =====================================================
    # SAVE TELEMETRY
    # =====================================================

    try:

        save_telemetry(
            vehicle_data
        )

        print(
            "TELEMETRY SAVED SUCCESSFULLY"
        )

    except Exception as error:

        print(
            "TELEMETRY SAVE ERROR:",
            error
        )


    return vehicle_data


# =========================================================
# CUSTOM PREDICTION ENDPOINT
# =========================================================

@app.post("/predict")
def predict_health(
    data: TelemetryData
):

    report = analyze_vehicle(

        engine_temp=
            data.engine_temp,

        rpm=
            data.rpm,

        battery_voltage=
            data.battery_voltage,

        oil_pressure=
            data.oil_pressure
    )

    return report