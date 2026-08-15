import csv
import os
from datetime import datetime


DATA_FILE = "vehicle_telemetry.csv"


def save_telemetry(data):
    """
    Saves one vehicle telemetry reading
    into a CSV dataset.
    """

    file_exists = os.path.exists(DATA_FILE)

    fields = [
        "timestamp",
        "engine_temperature",
        "battery_voltage",
        "rpm",
        "fuel_level",
        "oil_level",
        "coolant_temperature",
        "speed",
        "tire_pressure",
        "steering_angle",
        "lateral_acceleration",
        "yaw_rate",
        "front_left_speed",
        "front_right_speed",
        "rear_left_speed",
        "rear_right_speed",
        "sensor_risk",
        "behavior_risk",
        "alignment_risk",
        "combined_risk",
        "vehicle_status"
    ]

    with open(
        DATA_FILE,
        mode="a",
        newline="",
        encoding="utf-8"
    ) as file:

        writer = csv.DictWriter(
            file,
            fieldnames=fields
        )

        # Create CSV header only once
        if not file_exists:
            writer.writeheader()

        writer.writerow({
            "timestamp":
                datetime.now().isoformat(),

            "engine_temperature":
                data["engine_temperature"],

            "battery_voltage":
                data["battery_voltage"],

            "rpm":
                data["rpm"],

            "fuel_level":
                data["fuel_level"],

            "oil_level":
                data["oil_level"],

            "coolant_temperature":
                data["coolant_temperature"],

            "speed":
                data["speed"],

            "tire_pressure":
                data["tire_pressure"],

            "steering_angle":
                data["steering_angle"],

            "lateral_acceleration":
                data["lateral_acceleration"],

            "yaw_rate":
                data["yaw_rate"],

            "front_left_speed":
                data["wheel_speeds"]["front_left"],

            "front_right_speed":
                data["wheel_speeds"]["front_right"],

            "rear_left_speed":
                data["wheel_speeds"]["rear_left"],

            "rear_right_speed":
                data["wheel_speeds"]["rear_right"],

            "sensor_risk":
                data["sensor_analysis"]["overall_risk"],

            "behavior_risk":
                data["behavior_analysis"]["overall_risk"],

            "alignment_risk":
                data["behavior_analysis"]["alignment_risk"],

            "combined_risk":
                data["fusion_analysis"]["combined_risk"],

            "vehicle_status":
                data["fusion_analysis"]["final_status"]
        })