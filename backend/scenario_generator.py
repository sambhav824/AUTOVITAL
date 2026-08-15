import random


def generate_scenario():
    """
    Generates realistic simulated vehicle conditions.

    Scenarios:
    - normal
    - alignment_issue
    - low_oil
    - overheating
    - battery_issue
    """

    scenario = random.choice([
        "normal",
        "alignment_issue",
        "low_oil",
        "overheating",
        "battery_issue"
    ])

    # ==================================================
    # NORMAL VEHICLE
    # ==================================================

    if scenario == "normal":

        engine_temp = random.uniform(85, 98)
        battery_voltage = random.uniform(12.4, 13.8)
        rpm = random.randint(900, 3000)
        oil_pressure = random.uniform(35, 55)
        oil_level = random.uniform(60, 100)
        tire_pressure = random.uniform(30, 35)

        steering_angle = random.uniform(-2, 2)
        lateral_acceleration = random.uniform(-0.8, 0.8)
        yaw_rate = random.uniform(-1, 1)

        speed = random.uniform(20, 90)

        wheel_difference = random.uniform(0, 1.5)


    # ==================================================
    # ALIGNMENT ISSUE
    # ==================================================

    elif scenario == "alignment_issue":

        engine_temp = random.uniform(85, 98)
        battery_voltage = random.uniform(12.4, 13.8)
        rpm = random.randint(1200, 3200)
        oil_pressure = random.uniform(35, 55)
        oil_level = random.uniform(60, 100)

        # Slightly abnormal tyre pressure
        tire_pressure = random.uniform(26, 30)

        # Repeated steering correction
        steering_angle = random.uniform(-8, 8)

        # Vehicle tends to move laterally
        lateral_acceleration = random.choice([
            random.uniform(1.2, 2.5),
            random.uniform(-2.5, -1.2)
        ])

        # Increased yaw behaviour
        yaw_rate = random.choice([
            random.uniform(1.8, 4),
            random.uniform(-4, -1.8)
        ])

        speed = random.uniform(30, 100)

        # Larger wheel-speed difference
        wheel_difference = random.uniform(2.5, 6)


    # ==================================================
    # LOW OIL
    # ==================================================

    elif scenario == "low_oil":

        engine_temp = random.uniform(95, 108)
        battery_voltage = random.uniform(12.2, 13.6)
        rpm = random.randint(1000, 3500)

        oil_pressure = random.uniform(15, 28)
        oil_level = random.uniform(10, 35)

        tire_pressure = random.uniform(30, 35)

        steering_angle = random.uniform(-2, 2)
        lateral_acceleration = random.uniform(-0.8, 0.8)
        yaw_rate = random.uniform(-1, 1)

        speed = random.uniform(20, 90)

        wheel_difference = random.uniform(0, 1.5)


    # ==================================================
    # OVERHEATING
    # ==================================================

    elif scenario == "overheating":

        engine_temp = random.uniform(105, 120)
        battery_voltage = random.uniform(12.0, 13.5)
        rpm = random.randint(1500, 4000)

        oil_pressure = random.uniform(25, 45)
        oil_level = random.uniform(40, 90)

        tire_pressure = random.uniform(30, 35)

        steering_angle = random.uniform(-2, 2)
        lateral_acceleration = random.uniform(-0.8, 0.8)
        yaw_rate = random.uniform(-1, 1)

        speed = random.uniform(20, 100)

        wheel_difference = random.uniform(0, 1.5)


    # ==================================================
    # BATTERY ISSUE
    # ==================================================

    else:

        engine_temp = random.uniform(85, 100)

        battery_voltage = random.uniform(
            10.8, 11.9
        )

        rpm = random.randint(900, 3500)

        oil_pressure = random.uniform(30, 55)
        oil_level = random.uniform(50, 100)

        tire_pressure = random.uniform(30, 35)

        steering_angle = random.uniform(-2, 2)
        lateral_acceleration = random.uniform(-0.8, 0.8)
        yaw_rate = random.uniform(-1, 1)

        speed = random.uniform(20, 90)

        wheel_difference = random.uniform(0, 1.5)


    # ==================================================
    # Generate wheel speeds
    # ==================================================

    base_speed = speed

    front_left = base_speed + random.uniform(
        -wheel_difference,
        wheel_difference
    )

    front_right = base_speed + random.uniform(
        -wheel_difference,
        wheel_difference
    )

    rear_left = base_speed + random.uniform(
        -wheel_difference,
        wheel_difference
    )

    rear_right = base_speed + random.uniform(
        -wheel_difference,
        wheel_difference
    )


    return {

        "scenario": scenario,

        "engine_temperature": round(
            engine_temp, 2
        ),

        "battery_voltage": round(
            battery_voltage, 2
        ),

        "rpm": rpm,

        "oil_pressure": round(
            oil_pressure, 2
        ),

        "oil_level": round(
            oil_level, 2
        ),

        "tire_pressure": round(
            tire_pressure, 2
        ),

        "speed": round(
            speed, 2
        ),

        "steering_angle": round(
            steering_angle, 2
        ),

        "lateral_acceleration": round(
            lateral_acceleration, 2
        ),

        "yaw_rate": round(
            yaw_rate, 2
        ),

        "front_left_speed": round(
            front_left, 2
        ),

        "front_right_speed": round(
            front_right, 2
        ),

        "rear_left_speed": round(
            rear_left, 2
        ),

        "rear_right_speed": round(
            rear_right, 2
        )
    }