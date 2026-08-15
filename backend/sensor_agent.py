"""
Vehicle-specific Sensor Agent.

The agent keeps the same output shape used by the existing
Fusion Agent, while applying different thresholds to EV,
Petrol, and Diesel vehicles.
"""


def _clamp(value, low=0, high=100):
    return max(low, min(high, value))


def _status_from_risk(risk):
    if risk >= 70:
        return "Critical"
    if risk >= 40:
        return "Warning"
    return "Normal"


def analyze_sensors(
    vehicle_type="PETROL",
    engine_temp=None,
    rpm=None,
    battery_voltage=None,
    oil_pressure=None,
    oil_level=None,
    tire_pressure=None,
    battery_soc=None,
    battery_temperature=None,
    battery_health=None,
    motor_temperature=None,
    motor_rpm=None,
):
    """
    Vehicle-specific sensor analysis.

    EV:
        Battery SOC, pack voltage, battery temperature,
        battery health, motor temperature, motor RPM, tyre pressure.

    Petrol/Diesel:
        Engine temperature, battery voltage, oil pressure,
        oil level, tyre pressure, RPM.
    """

    vehicle_type = str(vehicle_type or "PETROL").strip().upper()

    if vehicle_type in (
        "ELECTRIC",
        "ELECTRIC VEHICLE",
        "BEV",
    ):
        vehicle_type = "EV"

    elif "DIESEL" in vehicle_type:
        vehicle_type = "DIESEL"

    else:
        vehicle_type = "PETROL"

    risks = {}
    warnings = []

    # =====================================================
    # EV
    # =====================================================

    if vehicle_type == "EV":

        # Battery SOC
        soc = float(battery_soc if battery_soc is not None else 100)

        if soc < 15:
            risks["battery_soc"] = 90
            warnings.append("Battery charge is critically low.")

        elif soc < 25:
            risks["battery_soc"] = 65
            warnings.append("Battery charge is low.")

        elif soc < 35:
            risks["battery_soc"] = 35

        else:
            risks["battery_soc"] = 10

        # High-voltage pack voltage
        voltage = float(
            battery_voltage
            if battery_voltage is not None
            else 400
        )

        if voltage < 330:
            risks["battery_voltage"] = 90
            warnings.append(
                "Battery pack voltage is critically low."
            )

        elif voltage < 360:
            risks["battery_voltage"] = 65
            warnings.append(
                "Battery pack voltage is below the preferred range."
            )

        elif voltage > 430:
            risks["battery_voltage"] = 60
            warnings.append(
                "Battery pack voltage is unusually high."
            )

        else:
            risks["battery_voltage"] = 10

        # Battery temperature
        batt_temp = float(
            battery_temperature
            if battery_temperature is not None
            else 25
        )

        if batt_temp >= 55:
            risks["battery_temperature"] = 95
            warnings.append(
                "Critical battery temperature detected."
            )

        elif batt_temp >= 45:
            risks["battery_temperature"] = 75
            warnings.append(
                "High battery temperature detected."
            )

        elif batt_temp >= 40:
            risks["battery_temperature"] = 40

        elif batt_temp < 0:
            risks["battery_temperature"] = 45
            warnings.append(
                "Battery temperature is unusually low."
            )

        else:
            risks["battery_temperature"] = 10

        # Battery health / SOH
        soh = float(
            battery_health
            if battery_health is not None
            else 100
        )

        if soh < 70:
            risks["battery_health"] = 90
            warnings.append(
                "Battery health is critically degraded."
            )

        elif soh < 80:
            risks["battery_health"] = 65
            warnings.append(
                "Battery health is significantly degraded."
            )

        elif soh < 90:
            risks["battery_health"] = 35

        else:
            risks["battery_health"] = 10

        # Motor temperature
        motor_temp = float(
            motor_temperature
            if motor_temperature is not None
            else 40
        )

        if motor_temp >= 110:
            risks["motor_temperature"] = 95
            warnings.append(
                "Critical electric motor temperature detected."
            )

        elif motor_temp >= 90:
            risks["motor_temperature"] = 75
            warnings.append(
                "High electric motor temperature detected."
            )

        elif motor_temp >= 80:
            risks["motor_temperature"] = 40

        else:
            risks["motor_temperature"] = 10

        # Motor RPM
        motor_rpm_value = float(
            motor_rpm
            if motor_rpm is not None
            else 0
        )

        if motor_rpm_value > 11000:
            risks["motor_rpm"] = 75
            warnings.append(
                "Electric motor RPM is unusually high."
            )

        elif motor_rpm_value > 9500:
            risks["motor_rpm"] = 40

        else:
            risks["motor_rpm"] = 10

        # EV tyre pressure
        tire = float(
            tire_pressure
            if tire_pressure is not None
            else 35
        )

        if tire < 26 or tire > 40:
            risks["tyre_pressure"] = 75
            warnings.append(
                "Abnormal EV tyre pressure detected."
            )

        elif tire < 28 or tire > 38:
            risks["tyre_pressure"] = 40

        else:
            risks["tyre_pressure"] = 10

        overall_risk = round(
            sum(risks.values()) / len(risks)
        )

        return {
            "vehicle_type": "EV",
            "overall_risk": _clamp(overall_risk),
            "risks": risks,
            "warnings": list(dict.fromkeys(warnings)),
            "status": _status_from_risk(overall_risk),
        }

    # =====================================================
    # PETROL / DIESEL
    # =====================================================

    engine = float(
        engine_temp if engine_temp is not None else 90
    )

    rpm_value = float(
        rpm if rpm is not None else 1500
    )

    voltage = float(
        battery_voltage
        if battery_voltage is not None
        else 12.6
    )

    oil_p = float(
        oil_pressure if oil_pressure is not None else 40
    )

    oil = float(
        oil_level if oil_level is not None else 100
    )

    tire = float(
        tire_pressure if tire_pressure is not None else 32
    )

    if vehicle_type == "DIESEL":

        # Diesel operating thresholds
        if engine >= 115:
            risks["engine_temperature"] = 90
            warnings.append(
                "Critical diesel engine temperature detected."
            )
        elif engine >= 105:
            risks["engine_temperature"] = 70
            warnings.append(
                "High diesel engine temperature detected."
            )
        elif engine >= 98:
            risks["engine_temperature"] = 35
        else:
            risks["engine_temperature"] = 10

        if voltage < 11.5:
            risks["battery"] = 85
            warnings.append(
                "Diesel vehicle battery voltage is critically low."
            )
        elif voltage < 12.0:
            risks["battery"] = 55
            warnings.append(
                "Diesel vehicle battery voltage is low."
            )
        else:
            risks["battery"] = 10

        if oil_p < 20:
            risks["oil_pressure"] = 90
            warnings.append(
                "Critically low diesel oil pressure detected."
            )
        elif oil_p < 28:
            risks["oil_pressure"] = 65
            warnings.append(
                "Low diesel oil pressure detected."
            )
        elif oil_p < 35:
            risks["oil_pressure"] = 35
        else:
            risks["oil_pressure"] = 10

        if oil < 15:
            risks["oil_level"] = 90
            warnings.append(
                "Diesel oil level is critically low."
            )
        elif oil < 25:
            risks["oil_level"] = 60
            warnings.append(
                "Diesel oil level is low."
            )
        elif oil < 35:
            risks["oil_level"] = 35
        else:
            risks["oil_level"] = 10

        if rpm_value > 4300:
            risks["rpm"] = 70
            warnings.append(
                "Diesel engine RPM is unusually high."
            )
        elif rpm_value > 3800:
            risks["rpm"] = 35
        else:
            risks["rpm"] = 10

        if tire < 27 or tire > 42:
            risks["tyre_pressure"] = 75
            warnings.append(
                "Abnormal diesel tyre pressure detected."
            )
        elif tire < 29 or tire > 40:
            risks["tyre_pressure"] = 35
        else:
            risks["tyre_pressure"] = 10

    else:

        # Petrol operating thresholds
        if engine >= 115:
            risks["engine_temperature"] = 90
            warnings.append(
                "Critical petrol engine temperature detected."
            )
        elif engine >= 105:
            risks["engine_temperature"] = 70
            warnings.append(
                "High petrol engine temperature detected."
            )
        elif engine >= 98:
            risks["engine_temperature"] = 35
        else:
            risks["engine_temperature"] = 10

        if voltage < 11.5:
            risks["battery"] = 85
            warnings.append(
                "Petrol vehicle battery voltage is critically low."
            )
        elif voltage < 12.0:
            risks["battery"] = 55
            warnings.append(
                "Petrol vehicle battery voltage is low."
            )
        else:
            risks["battery"] = 10

        if oil_p < 18:
            risks["oil_pressure"] = 90
            warnings.append(
                "Critically low petrol oil pressure detected."
            )
        elif oil_p < 25:
            risks["oil_pressure"] = 65
            warnings.append(
                "Low petrol oil pressure detected."
            )
        elif oil_p < 32:
            risks["oil_pressure"] = 35
        else:
            risks["oil_pressure"] = 10

        if oil < 15:
            risks["oil_level"] = 90
            warnings.append(
                "Petrol oil level is critically low."
            )
        elif oil < 25:
            risks["oil_level"] = 60
            warnings.append(
                "Petrol oil level is low."
            )
        elif oil < 35:
            risks["oil_level"] = 35
        else:
            risks["oil_level"] = 10

        if rpm_value > 6000:
            risks["rpm"] = 70
            warnings.append(
                "Petrol engine RPM is unusually high."
            )
        elif rpm_value > 5000:
            risks["rpm"] = 35
        else:
            risks["rpm"] = 10

        if tire < 25 or tire > 40:
            risks["tyre_pressure"] = 75
            warnings.append(
                "Abnormal petrol tyre pressure detected."
            )
        elif tire < 28 or tire > 37:
            risks["tyre_pressure"] = 35
        else:
            risks["tyre_pressure"] = 10

    overall_risk = round(
        sum(risks.values()) / len(risks)
    )

    return {
        "vehicle_type": vehicle_type,
        "overall_risk": _clamp(overall_risk),
        "risks": risks,
        "warnings": list(dict.fromkeys(warnings)),
        "status": _status_from_risk(overall_risk),
    }