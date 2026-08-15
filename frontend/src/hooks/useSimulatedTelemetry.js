import { useEffect, useMemo, useState } from "react";

const API_URL = "https://autovital.onrender.com";

export function useSimulatedTelemetry() {
  const [metrics, setMetrics] = useState({
    engineTemperature: 0,
    batteryVoltage: 0,
    fuelLevel: 0,
    oilLevel: 0,
    coolantTemperature: 0,
    rpm: 0,
    speed: 0,
    healthScore: 94,
    status: "Loading...",
    tirePressure: 32,
    odometer: 0,
    remainingRange: 0,
    lastServiceDate: "2026-07-01",
    recommendations: [],
  });

  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchVehicleData() {
      try {
        const response = await fetch(`${API_URL}/vehicle`);

        if (!response.ok) {
          throw new Error(`Backend unavailable: ${response.status}`);
        }

        const data = await response.json();

        console.log("Vehicle API Data:", data);

        setMetrics((prev) => ({
          ...prev,

          engineTemperature: data.engine_temperature ?? prev.engineTemperature,
          batteryVoltage: data.battery_voltage ?? prev.batteryVoltage,
          fuelLevel: data.fuel_level ?? prev.fuelLevel,
          oilLevel: data.oil_level ?? prev.oilLevel,
          coolantTemperature:
            data.coolant_temperature ?? prev.coolantTemperature,

          rpm: data.rpm ?? prev.rpm,
          speed: data.speed ?? prev.speed,

          status: data.health ?? prev.status,
          healthScore: data.health_score ?? prev.healthScore,

          tirePressure: data.tire_pressure ?? prev.tirePressure,
          odometer: data.odometer ?? prev.odometer,
          remainingRange: data.remaining_range ?? prev.remainingRange,

          recommendations: data.recommendations ?? prev.recommendations,
        }));

        setHistory((prev) => [
          ...prev.slice(-6),
          {
            name: new Date().toLocaleTimeString(),

            engineTemperature:
              data.engine_temperature ?? 0,

            rpm: data.rpm ?? 0,

            batteryVoltage:
              data.battery_voltage ?? 0,

            fuelConsumption:
              data.fuel_consumption ?? 7,

            healthTrend:
              data.health_score ?? 0,
          },
        ]);

        setLoading(false);
      } catch (err) {
        console.error("Error fetching vehicle data:", err);
      }
    }

    // Fetch immediately
    fetchVehicleData();

    // Refresh every 3 seconds
    const interval = setInterval(fetchVehicleData, 3000);

    return () => clearInterval(interval);
  }, []);

  const derived = useMemo(
    () => ({
      vehicleStatusTone:
        metrics.status === "Healthy"
          ? "success"
          : "warning",

      confidence: 96,

      riskLevel:
        metrics.healthScore >= 90
          ? "Low"
          : metrics.healthScore >= 70
          ? "Moderate"
          : "High",
    }),
    [metrics]
  );

  return {
    metrics,
    history,
    loading,
    derived,
  };
}