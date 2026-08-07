import { useEffect, useMemo, useState } from "react";

const API_BASE = import.meta.env.VITE_API_URL || "https://autovital.onrender.com";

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
        const response = await fetch(`${API_BASE}/vehicle`);
        if (!response.ok) {
          throw new Error("Backend unavailable");
        }
        const data = await response.json();
        setMetrics((prev) => ({
          ...prev,
          engineTemperature: data.engine_temperature,
          batteryVoltage: data.battery_voltage,
          fuelLevel: data.fuel_level,
          oilLevel: data.oil_level,
          coolantTemperature: data.coolant_temperature,
          rpm: data.rpm,
          speed: data.speed,
          status: data.health,
          healthScore: data.health_score,
          tirePressure: data.tire_pressure ?? prev.tirePressure,
          odometer: data.odometer ?? prev.odometer,
          remainingRange: data.remaining_range ?? prev.remainingRange,
          recommendations: data.recommendations ?? [],
        }));
        setHistory((prev) => [
          ...prev.slice(-6),
          {
            name: new Date().toLocaleTimeString(),
            engineTemperature: data.engine_temperature,
            rpm: data.rpm,
            batteryVoltage: data.battery_voltage,
            fuelConsumption: 7,
            healthTrend: data.health_score,
          },
        ]);
        setLoading(false);
      } catch (err) {
        console.error("Error fetching vehicle data:", err);
      }
    }

    fetchVehicleData();
    const interval = setInterval(fetchVehicleData, 3000);
    return () => clearInterval(interval);
  }, []);

  const derived = useMemo(
    () => ({
      vehicleStatusTone:
        metrics.status === "Healthy" ? "success" : "warning",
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
