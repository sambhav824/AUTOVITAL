import csv
import random

from scenario_generator import generate_scenario


OUTPUT_FILE = "alignment_training_data.csv"


# Number of samples for each scenario
SAMPLES = {
    "normal": 300,
    "alignment_issue": 300,
    "low_oil": 150,
    "overheating": 150,
    "battery_issue": 150
}


def generate_dataset():

    rows = []

    print("Generating training dataset...")

    for scenario_name, count in SAMPLES.items():

        print(
            f"Generating {count} samples for: "
            f"{scenario_name}"
        )

        for _ in range(count):

            # Generate a scenario
            data = generate_scenario()

            # Make sure generated scenario matches
            # the requested class
            while data["scenario"] != scenario_name:
                data = generate_scenario()


            # =================================================
            # Alignment label
            # =================================================

            if scenario_name == "alignment_issue":
                alignment_label = 1
            else:
                alignment_label = 0


            # =================================================
            # Calculate wheel-speed difference
            # =================================================

            wheel_speeds = [
                data["front_left_speed"],
                data["front_right_speed"],
                data["rear_left_speed"],
                data["rear_right_speed"]
            ]

            wheel_speed_difference = (
                max(wheel_speeds)
                - min(wheel_speeds)
            )


            # =================================================
            # Create training row
            # =================================================

            row = {

                # Scenario information
                "scenario":
                    scenario_name,

                # Vehicle features
                "engine_temperature":
                    data["engine_temperature"],

                "battery_voltage":
                    data["battery_voltage"],

                "rpm":
                    data["rpm"],

                "oil_pressure":
                    data["oil_pressure"],

                "oil_level":
                    data["oil_level"],

                "tire_pressure":
                    data["tire_pressure"],

                "speed":
                    data["speed"],

                # Behaviour features
                "steering_angle":
                    data["steering_angle"],

                "lateral_acceleration":
                    data["lateral_acceleration"],

                "yaw_rate":
                    data["yaw_rate"],

                # Wheel features
                "front_left_speed":
                    data["front_left_speed"],

                "front_right_speed":
                    data["front_right_speed"],

                "rear_left_speed":
                    data["rear_left_speed"],

                "rear_right_speed":
                    data["rear_right_speed"],

                "wheel_speed_difference":
                    round(
                        wheel_speed_difference,
                        3
                    ),

                # ML target
                "alignment_label":
                    alignment_label
            }

            rows.append(row)


    # =====================================================
    # Shuffle dataset
    # =====================================================

    random.shuffle(rows)


    # =====================================================
    # Save CSV
    # =====================================================

    fieldnames = list(
        rows[0].keys()
    )

    with open(
        OUTPUT_FILE,
        "w",
        newline="",
        encoding="utf-8"
    ) as file:

        writer = csv.DictWriter(
            file,
            fieldnames=fieldnames
        )

        writer.writeheader()

        writer.writerows(rows)


    # =====================================================
    # Summary
    # =====================================================

    alignment_count = sum(
        row["alignment_label"] == 1
        for row in rows
    )

    normal_count = sum(
        row["alignment_label"] == 0
        for row in rows
    )


    print()
    print("====================================")
    print("TRAINING DATASET CREATED")
    print("====================================")

    print(
        f"Total samples: {len(rows)}"
    )

    print(
        f"Alignment samples: {alignment_count}"
    )

    print(
        f"Non-alignment samples: {normal_count}"
    )

    print(
        f"Saved to: {OUTPUT_FILE}"
    )


if __name__ == "__main__":
    generate_dataset()