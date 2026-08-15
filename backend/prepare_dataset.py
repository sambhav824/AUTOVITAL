import pandas as pd
import os


INPUT_FILE = "vehicle_telemetry.csv"
OUTPUT_FILE = "prepared_vehicle_dataset.csv"


def prepare_dataset():

    print("Loading telemetry dataset...")

    if not os.path.exists(INPUT_FILE):
        print(f"ERROR: {INPUT_FILE} not found.")
        return

    df = pd.read_csv(INPUT_FILE)

    print("\n================================")
    print("DATASET INFORMATION")
    print("================================")

    print(f"Total readings: {len(df)}")
    print(f"Total columns: {len(df.columns)}")

    print("\nColumns:")
    for column in df.columns:
        print("-", column)


    # ================================================
    # Check missing values
    # ================================================

    print("\n================================")
    print("MISSING VALUES")
    print("================================")

    missing = df.isnull().sum()

    print(missing)


    # ================================================
    # Remove duplicate rows
    # ================================================

    before = len(df)

    df = df.drop_duplicates()

    after = len(df)

    print("\nDuplicates removed:", before - after)


    # ================================================
    # Convert timestamp
    # ================================================

    if "timestamp" in df.columns:

        df["timestamp"] = pd.to_datetime(
            df["timestamp"],
            errors="coerce"
        )


    # ================================================
    # Create wheel-speed features
    # ================================================

    if all(
        column in df.columns
        for column in [
            "front_left_speed",
            "front_right_speed",
            "rear_left_speed",
            "rear_right_speed"
        ]
    ):

        wheel_columns = [
            "front_left_speed",
            "front_right_speed",
            "rear_left_speed",
            "rear_right_speed"
        ]

        df["wheel_speed_max"] = df[
            wheel_columns
        ].max(axis=1)

        df["wheel_speed_min"] = df[
            wheel_columns
        ].min(axis=1)

        df["wheel_speed_difference"] = (
            df["wheel_speed_max"]
            - df["wheel_speed_min"]
        )


    # ================================================
    # Alignment-related features
    # ================================================

    if "steering_angle" in df.columns:

        df["absolute_steering_angle"] = (
            df["steering_angle"].abs()
        )


    if "lateral_acceleration" in df.columns:

        df["absolute_lateral_acceleration"] = (
            df["lateral_acceleration"].abs()
        )


    if "yaw_rate" in df.columns:

        df["absolute_yaw_rate"] = (
            df["yaw_rate"].abs()
        )


    # ================================================
    # Save prepared dataset
    # ================================================

    df.to_csv(
        OUTPUT_FILE,
        index=False
    )


    print("\n================================")
    print("DATASET PREPARED")
    print("================================")

    print(
        f"Saved to: {OUTPUT_FILE}"
    )

    print(
        f"Final rows: {len(df)}"
    )

    print(
        f"Final columns: {len(df.columns)}"
    )


if __name__ == "__main__":
    prepare_dataset()