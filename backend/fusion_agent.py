def analyze_fusion(
    ai_report,
    sensor_report,
    behavior_report
):
    """
    Fusion Agent

    Combines:
    1. Existing AI Engine
    2. Sensor Agent
    3. Behaviour Agent
    4. Alignment analysis

    Risk scale:
        0-25  -> Healthy
        26-50 -> Warning
        51-100 -> Critical

    This keeps the final status consistent with the risk
    displayed by the dashboard.
    """

    # ==================================================
    # Extract risks
    # ==================================================

    sensor_risk = sensor_report.get(
        "overall_risk", 0
    )

    behavior_risk = behavior_report.get(
        "overall_risk", 0
    )

    alignment_risk = behavior_report.get(
        "alignment_risk", 0
    )

    ai_score = ai_report.get(
        "health_score", 100
    )

    ai_status = ai_report.get(
        "status", "Healthy"
    )

    # ==================================================
    # Convert AI health score to risk
    # ==================================================

    ai_risk = max(
        0,
        min(100, 100 - ai_score)
    )

    # ==================================================
    # Weighted Fusion
    #
    # Sensor       = 35%
    # Behaviour    = 25%
    # Alignment    = 25%
    # AI Engine    = 15%
    # ==================================================

    combined_risk = round(
        (
            sensor_risk * 0.35
            + behavior_risk * 0.25
            + alignment_risk * 0.25
            + ai_risk * 0.15
        )
    )

    combined_risk = max(
        0,
        min(100, combined_risk)
    )

    # ==================================================
    # CRITICAL OVERRIDES
    # ==================================================

    critical_condition = False
    critical_reasons = []

    if ai_status == "Critical":
        critical_condition = True
        critical_reasons.append(
            "AI engine detected a critical vehicle condition"
        )

    if sensor_risk >= 75:
        critical_condition = True
        critical_reasons.append(
            "Critical sensor risk detected"
        )

    if alignment_risk >= 90:
        critical_condition = True
        critical_reasons.append(
            "Severe vehicle alignment risk detected"
        )

    # ==================================================
    # FINAL STATUS
    #
    # IMPORTANT:
    # combined_risk is a RISK score, not a health score.
    #
    # 0-25   = Healthy
    # 26-50  = Warning
    # 51-100 = Critical
    # ==================================================

    if critical_condition:

        final_status = "Critical"

        combined_risk = max(
            combined_risk,
            51
        )

    elif combined_risk > 50:

        final_status = "Critical"

    elif combined_risk >= 26:

        final_status = "Warning"

    else:

        final_status = "Healthy"

    # ==================================================
    # Collect concerns
    # ==================================================

    concerns = []

    sensor_warnings = sensor_report.get(
        "warnings", []
    )

    behavior_warnings = behavior_report.get(
        "warnings", []
    )

    concerns.extend(
        sensor_warnings
    )

    concerns.extend(
        behavior_warnings
    )

    concerns.extend(
        critical_reasons
    )

    # Remove duplicates
    concerns = list(
        dict.fromkeys(concerns)
    )

    # ==================================================
    # Alignment status
    # ==================================================

    if alignment_risk >= 70:

        alignment_status = "High Risk"

    elif alignment_risk >= 40:

        alignment_status = "Moderate Risk"

    else:

        alignment_status = "Low Risk"

    # ==================================================
    # Recommendations
    # ==================================================

    recommendations = []

    if critical_condition:

        recommendations.append(
            "Immediate vehicle inspection is recommended."
        )

    if alignment_risk >= 70:

        recommendations.append(
            "Inspect wheel alignment and steering system."
        )

    elif alignment_risk >= 40:

        recommendations.append(
            "Monitor steering behaviour and "
            "consider a wheel alignment inspection."
        )

    if sensor_risk >= 70:

        recommendations.append(
            "Immediate inspection of critical "
            "vehicle sensor readings is recommended."
        )

    elif sensor_risk >= 40:

        recommendations.append(
            "Inspect abnormal sensor readings "
            "during the next service."
        )

    if behavior_risk >= 50:

        recommendations.append(
            "Abnormal vehicle behaviour detected. "
            "Inspect the vehicle for possible mechanical issues."
        )

    if ai_risk >= 50:

        recommendations.append(
            "AI engine indicates elevated vehicle health risk."
        )

    if not recommendations:

        recommendations.append(
            "Vehicle systems are operating normally."
        )

    # ==================================================
    # Primary concern
    # ==================================================

    if critical_condition:

        primary_concern = (
            "Critical vehicle condition detected"
        )

    elif alignment_risk >= 70:

        primary_concern = (
            "Possible wheel alignment abnormality"
        )

    elif sensor_risk >= 70:

        primary_concern = (
            "Critical sensor condition detected"
        )

    elif behavior_risk >= 50:

        primary_concern = (
            "Abnormal vehicle behaviour detected"
        )

    elif sensor_risk >= 40:

        primary_concern = (
            "Vehicle sensor readings require attention"
        )

    else:

        primary_concern = (
            "No major abnormality detected"
        )

    # ==================================================
    # Final result
    # ==================================================

    return {

        "final_status":
            final_status,

        "combined_risk":
            combined_risk,

        "primary_concern":
            primary_concern,

        "ai_risk":
            ai_risk,

        "sensor_risk":
            sensor_risk,

        "behavior_risk":
            behavior_risk,

        "alignment_risk":
            alignment_risk,

        "alignment_status":
            alignment_status,

        "critical_condition":
            critical_condition,

        "concerns":
            concerns,

        "recommendations":
            recommendations
    }