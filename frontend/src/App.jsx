import { useEffect, useMemo, useState } from "react";

import { onAuthStateChanged } from "firebase/auth";
import { auth, db } from "./firebase/firebase";
import { doc, getDoc } from "firebase/firestore";

import Login from "./components/Login";
import ChooseVehicle from "./components/ChooseVehicle";

import {
  Activity,
  BatteryCharging,
  BrainCircuit,
  CalendarClock,
  Car,
  CircleGauge,
  Droplets,
  Fuel,
  GaugeCircle,
  Radar,
  Thermometer,
  TimerReset,
  Waves,
  BellRing,
  ShieldCheck,
  Wrench,
  Cpu,
  ToggleLeft,
  Smartphone,
  Sparkles,
  Zap,
} from "lucide-react";

import AIDiagnosisCard from "./components/AIDiagnosisCard";
import Sidebar from "./components/Sidebar";
import Navbar from "./components/Navbar";
import StatCard from "./components/StatCard";
import CircularHealthScore from "./components/CircularHealthScore";
import Gauge from "./components/Gauge";
import GlassCard from "./components/GlassCard";
import LineChartCard from "./components/LineChartCard";
import AlertCard from "./components/AlertCard";
import MaintenanceTimeline from "./components/MaintenanceTimeline";
import VehicleInfoCard from "./components/VehicleInfoCard";
import StatusBadge from "./components/StatusBadge";

import {
  alerts,
  connectedDevices,
  monthlyCosts,
  serviceHistory,
  upcomingServices,
} from "./data/mockData";


/* =========================================================
   FASTAPI BACKEND
   ========================================================= */

const API_URL = "https://autovital.onrender.com";


/* =========================================================
   VEHICLE TELEMETRY HOOK
   ========================================================= */

function useVehicleTelemetry(vehicleType = "PETROL") {

  const normalizedType =
    String(vehicleType)
      .trim()
      .toUpperCase();

  const isEV =
    normalizedType === "EV";
  const [metrics, setMetrics] = useState({
    engineTemperature: 0,

    // Common electrical data
    batteryVoltage: 0,
    batteryLevel: 0,
    batteryTemperature: 0,
    batteryHealth: 0,

    // ICE data
    fuelLevel: 0,
    oilLevel: 0,
    coolantTemperature: 0,
    oilPressure: 0,

    // Common data
    tirePressure: 0,
    rpm: 0,
    speed: 0,

    // EV data
    motorTemperature: 0,
    motorRpm: 0,
    chargingStatus: "Not Charging",
    regenerativeBraking: 0,

    steeringAngle: 0,
    lateralAcceleration: 0,
    yawRate: 0,

    healthScore: 0,
    status: "Loading",

    recommendations: [],
    issues: [],

    odometer: 0,
    lastServiceDate: "-",
    remainingRange: 0,

    sensorAnalysis: {},
    behaviorAnalysis: {},
    fusionAnalysis: {},
  });

  const [history, setHistory] = useState([]);

  const [loading, setLoading] = useState(true);

  const [derived, setDerived] = useState({
    confidence: 0,
    riskLevel: "Loading",
  });


  /* =======================================================
     FETCH VEHICLE DATA
     ======================================================= */

  const fetchVehicleData = async () => {
    try {
      const response = await fetch(
        `${API_URL}/vehicle?vehicle_type=${encodeURIComponent(
          vehicleType
        )}`
      );

      if (!response.ok) {
        throw new Error(
          `Backend returned ${response.status}`
        );
      }

      const data = await response.json();

      console.log(
        "LIVE VEHICLE DATA:",
        data
      );


      /* ===================================================
         EXTRACT AGENT RESULTS
         =================================================== */

      const sensor =
        data.sensor_analysis || {};

      const behavior =
        data.behavior_analysis || {};

      const fusion =
        data.fusion_analysis || {};


      /* ===================================================
         FUSION RESULT
         =================================================== */

      const combinedRisk =
        fusion.combined_risk ??
        0;

      const finalStatus =
        fusion.final_status ||
        data.health ||
        "Healthy";


      /*
       * Convert risk into health score.
       *
       * Example:
       * risk 0  -> health 100
       * risk 50 -> health 50
       * risk 80 -> health 20
       */

      const healthScore = Math.max(
        0,
        Math.min(
          100,
          100 - combinedRisk
        )
      );


      /* ===================================================
         RECOMMENDATIONS
         =================================================== */

      const recommendations =
        fusion.recommendations &&
        fusion.recommendations.length > 0
          ? fusion.recommendations
          : data.recommendations || [];


      /* ===================================================
         HISTORY
         =================================================== */

      const historyPoint = {
        name: new Date().toLocaleTimeString(
          [],
          {
            minute: "2-digit",
            second: "2-digit",
          }
        ),

        engineTemperature:
          data.engine_temperature ?? 0,

        rpm:
          data.rpm ?? 0,

        motorRpm:
          data.motor_rpm ??
          data.rpm ??
          0,

        batteryVoltage:
          data.battery_voltage ??
          data.battery_pack_voltage ??
          0,

        batteryTemperature:
          data.battery_temperature ??
          data.battery_pack_temperature ??
          data.coolant_temperature ??
          data.engine_temperature ??
          0,

        motorTemperature:
          data.motor_temperature ??
          data.engine_temperature ??
          0,

        batteryLevel:
          data.battery_soc ??
          data.battery_level ??
          data.soc ??
          data.fuel_level ??
          0,

        fuelConsumption:
          data.fuel_level ?? 0,

        healthTrend:
          healthScore,
      };


      setHistory((previous) => [
        ...previous.slice(-19),
        historyPoint,
      ]);


      /* ===================================================
         UPDATE METRICS
         =================================================== */

      setMetrics({

        engineTemperature:
          data.engine_temperature ?? 0,

        batteryVoltage:
          data.battery_voltage ??
          data.battery_pack_voltage ??
          0,

        batteryLevel:
          data.battery_soc ??
          data.battery_level ??
          data.soc ??
          // Temporary compatibility fallback:
          // current backend still sends fuel_level.
          data.fuel_level ??
          0,

        batteryTemperature:
          data.battery_temperature ??
          data.battery_pack_temperature ??
          // Compatibility fallback until backend
          // sends battery_temperature.
          data.coolant_temperature ??
          data.engine_temperature ??
          0,

        batteryHealth:
          data.battery_health ??
          data.battery_soh ??
          data.soh ??
          100,

        fuelLevel:
          data.fuel_level ?? 0,

        oilLevel:
          data.oil_level ?? 0,

        coolantTemperature:
          data.coolant_temperature ?? 0,

        oilPressure:
          data.oil_pressure ?? 0,

        tirePressure:
          data.tire_pressure ?? 0,

        rpm:
          data.rpm ?? 0,

        motorRpm:
          data.motor_rpm ??
          // Compatibility fallback for current backend.
          data.rpm ??
          0,

        motorTemperature:
          data.motor_temperature ??
          // Compatibility fallback for current backend.
          data.engine_temperature ??
          0,

        chargingStatus:
          data.charging_status ??
          (data.is_charging
            ? "Charging"
            : "Not Charging"),

        regenerativeBraking:
          data.regenerative_braking ??
          data.regen_efficiency ??
          0,

        speed:
          data.speed ?? 0,

        steeringAngle:
          data.steering_angle ?? 0,

        lateralAcceleration:
          data.lateral_acceleration ?? 0,

        yawRate:
          data.yaw_rate ?? 0,


        /* ===============================
           FINAL FUSION RESULT
           =============================== */

        healthScore:
          healthScore,

        status:
          finalStatus,


        /* ===============================
           RECOMMENDATIONS
           =============================== */

        recommendations:
          recommendations,


        issues:
          data.issues || [],


        /* ===============================
           EXISTING UI FIELDS
           =============================== */

        odometer:
          0,

        lastServiceDate:
          "-",

        remainingRange:
          Math.round(
            data.estimated_range ??
            data.remaining_range ??
            (
              data.fuel_level != null
                ? data.fuel_level * 4.5
                : 0
            )
          ),


        /* ===============================
           AI AGENTS
           =============================== */

        sensorAnalysis:
          sensor,

        behaviorAnalysis:
          behavior,

        fusionAnalysis:
          fusion,
      });


      /* ===================================================
         DERIVED INFORMATION
         =================================================== */

      setDerived({

        confidence:
          Math.round(
            healthScore
          ),

        riskLevel:
          finalStatus,
      });


      setLoading(false);

    } catch (error) {

      console.error(
        "Vehicle API Error:",
        error
      );

      setMetrics((previous) => ({
        ...previous,
        status: "Offline",
      }));

      setDerived({
        confidence: 0,
        riskLevel: "Offline",
      });

      setLoading(false);
    }
  };


  /* =======================================================
     AUTO REFRESH
     ======================================================= */

  useEffect(() => {

    // Clear old telemetry immediately when switching
    // between EV / Petrol / Diesel.
    setLoading(true);

    setHistory([]);

    setMetrics((previous) => ({
      ...previous,

      engineTemperature: 0,
      batteryVoltage: 0,
      batteryLevel: 0,
      batteryTemperature: 0,
      batteryHealth: 0,

      fuelLevel: 0,
      oilLevel: 0,
      coolantTemperature: 0,
      oilPressure: 0,

      tirePressure: 0,
      rpm: 0,
      speed: 0,

      motorTemperature: 0,
      motorRpm: 0,
      chargingStatus: "Not Charging",
      regenerativeBraking: 0,

      healthScore: 0,
      status: "Loading",

      recommendations: [],
      issues: [],

      sensorAnalysis: {},
      behaviorAnalysis: {},
      fusionAnalysis: {},
    }));

    fetchVehicleData();

    const interval = setInterval(
      fetchVehicleData,
      3000
    );

    return () => {
      clearInterval(interval);
    };

  }, [vehicleType]);


  return {
    metrics,
    history,
    loading,
    derived,
  };
}


/* =========================================================
   PAGE TITLES
   ========================================================= */

const pageTitles = {
  dashboard: "Dashboard Overview",
  live: "Live Monitoring",
  insights: "AI Insights",
  alerts: "Alerts Center",
  maintenance: "Maintenance Planner",
  analytics: "Performance Analytics",
  settings: "Settings",
};


/* =========================================================
   VEHICLE-SPECIFIC DASHBOARD PROFILES
   ========================================================= */

const VEHICLE_PROFILES = {
  EV: {
    type: "EV",
    name: "Electric Vehicle",
    dashboardName: "EV Health Dashboard",

    limits: {
      speed: 180,

      batteryVoltage: {
        min: 250,
        max: 450,
      },

      batteryTemperature: {
        min: 0,
        max: 60,
      },

      motorTemperature: {
        min: 20,
        max: 120,
      },

      motorRpm: {
        min: 0,
        max: 12000,
      },

      tirePressure: {
        min: 20,
        max: 45,
      },
    },
  },

  PETROL: {
    type: "PETROL",
    name: "Petrol Vehicle",
    dashboardName: "Petrol Vehicle Health Dashboard",

    limits: {
      speed: 180,

      engineTemperature: {
        min: 40,
        max: 120,
      },

      batteryVoltage: {
        min: 10,
        max: 14,
      },

      rpm: {
        min: 0,
        max: 7000,
      },

      tirePressure: {
        min: 20,
        max: 45,
      },
    },
  },

  DIESEL: {
    type: "DIESEL",
    name: "Diesel Vehicle",
    dashboardName: "Diesel Vehicle Health Dashboard",

    limits: {
      speed: 180,

      engineTemperature: {
        min: 40,
        max: 120,
      },

      batteryVoltage: {
        min: 10,
        max: 14,
      },

      rpm: {
        min: 0,
        max: 6000,
      },

      tirePressure: {
        min: 25,
        max: 50,
      },
    },
  },
};


/* =========================================================
   VEHICLE TYPE NORMALIZER
   ========================================================= */

function normalizeVehicleType(vehicleInfo) {

  const raw = String(
    vehicleInfo?.vehicleType ||
    vehicleInfo?.vehicle_type ||
    vehicleInfo?.vehicleTypeName ||
    vehicleInfo?.vehicle_type_name ||
    vehicleInfo?.fuelType ||
    vehicleInfo?.fuel_type ||
    vehicleInfo?.fuel ||
    vehicleInfo?.powertrain ||
    vehicleInfo?.propulsion ||
    vehicleInfo?.type ||
    "PETROL"
  )
    .trim()
    .toUpperCase()
    .replace(/[-_]/g, " ");

  if (
    raw === "EV" ||
    raw === "BEV" ||
    raw === "ELECTRIC" ||
    raw === "ELECTRIC VEHICLE" ||
    raw.includes("ELECTRIC")
  ) {
    return "EV";
  }

  if (
    raw.includes("DIESEL") ||
    raw.includes("DIESEL VEHICLE")
  ) {
    return "DIESEL";
  }

  if (
    raw.includes("PETROL") ||
    raw.includes("GASOLINE") ||
    raw.includes("PETROL VEHICLE")
  ) {
    return "PETROL";
  }

  return "PETROL";
}


/* =========================================================
   APP
   ========================================================= */

function App() {

  const [vehicleInfo, setVehicleInfo] =
    useState(null);

  const [activePage, setActivePage] =
    useState("dashboard");

  const [mobileOpen, setMobileOpen] =
    useState(false);

  const [theme, setTheme] =
    useState("dark");

  const [user, setUser] =
    useState(null);

  const [checkingAuth, setCheckingAuth] =
    useState(true);

  const [vehicleSelected, setVehicleSelected] =
    useState(false);

  const [checkingVehicle, setCheckingVehicle] =
    useState(true);


  /* =======================================================
     SELECTED VEHICLE PROFILE
     ======================================================= */

  const vehicleType =
    normalizeVehicleType(vehicleInfo);

  const vehicleProfile =
    VEHICLE_PROFILES[vehicleType] ||
    VEHICLE_PROFILES.PETROL;

  const isEV =
    vehicleType === "EV";


  /* =======================================================
     FIREBASE AUTH + VEHICLE
     ======================================================= */

  useEffect(() => {

    const unsubscribe =
      onAuthStateChanged(
        auth,
        async (currentUser) => {

          setUser(currentUser);

          if (currentUser) {

            try {

              const docRef =
                doc(
                  db,
                  "vehicles",
                  currentUser.uid
                );

              const docSnap =
                await getDoc(docRef);

              if (docSnap.exists()) {

                console.log(
                  "Vehicle Data:",
                  docSnap.data()
                );

                const savedVehicle =
                  docSnap.data();

                const resolvedVehicleType =
                  normalizeVehicleType(
                    savedVehicle
                  );

                console.log(
                  "Selected Vehicle:",
                  savedVehicle
                );

                console.log(
                  "Resolved Vehicle Type:",
                  resolvedVehicleType
                );

                setVehicleSelected(true);

                setVehicleInfo(
                  savedVehicle
                );

              } else {

                console.log(
                  "No vehicle document found"
                );

                setVehicleSelected(false);
              }

            } catch (error) {

              console.error(
                "Vehicle Firebase Error:",
                error
              );

            }

          }

          setCheckingVehicle(false);

          setCheckingAuth(false);
        }
      );

    return unsubscribe;

  }, []);


  /* =======================================================
     LIVE BACKEND TELEMETRY
     ======================================================= */

  const {
    metrics,
    history,
    loading,
    derived,
  } = useVehicleTelemetry(vehicleType);


  /* =======================================================
     STAT CARDS
     ======================================================= */

  const stats = useMemo(() => {

    if (isEV) {

      return [

        {
          title: "Battery Level",
          value: metrics.batteryLevel,
          unit: "%",
          description:
            "Current battery state of charge.",
          icon: BatteryCharging,
          accent: "emerald",
        },

        {
          title: "Battery Temperature",
          value: metrics.batteryTemperature,
          unit: "°C",
          description:
            "High-voltage battery thermal condition.",
          icon: Thermometer,
          accent: "rose",
        },

        {
          title: "Battery Health",
          value: metrics.batteryHealth,
          unit: "%",
          description:
            "Battery state of health.",
          icon: ShieldCheck,
          accent: "violet",
        },

        {
          title: "Motor Temperature",
          value: metrics.motorTemperature,
          unit: "°C",
          description:
            "Electric motor thermal condition.",
          icon: Thermometer,
          accent: "rose",
        },

        {
          title: "Motor RPM",
          value: metrics.motorRpm,
          unit: "RPM",
          description:
            "Electric motor rotational speed.",
          icon: Activity,
          accent: "amber",
        },

        {
          title: "Battery Voltage",
          value: metrics.batteryVoltage,
          unit: "V",
          description:
            "High-voltage battery pack.",
          icon: BatteryCharging,
          accent: "cyan",
        },

        {
          title: "Charging Status",
          value: metrics.chargingStatus,
          unit: "",
          description:
            "Current EV charging state.",
          icon: Zap,
          accent: "cyan",
        },

        {
          title: "Regenerative Braking",
          value: metrics.regenerativeBraking,
          unit: "%",
          description:
            "Regenerative braking efficiency.",
          icon: Waves,
          accent: "emerald",
        },

        {
          title: "Tire Pressure",
          value: metrics.tirePressure,
          unit: "PSI",
          description:
            "Live tire pressure reading.",
          icon: CircleGauge,
          accent: "cyan",
        },

        {
          title: "Vehicle Speed",
          value: metrics.speed,
          unit: "km/h",
          description:
            "Current vehicle speed.",
          icon: GaugeCircle,
          accent: "cyan",
        },

        {
          title: "Remaining Range",
          value: metrics.remainingRange,
          unit: "km",
          description:
            "Estimated remaining driving range.",
          icon: Radar,
          accent: "cyan",
        },

        {
          title: "Odometer",
          value:
            metrics.odometer.toLocaleString(),
          unit: "km",
          description:
            "Total recorded lifetime distance.",
          icon: TimerReset,
          accent: "violet",
        },

      ];

    }

    return [

      {
        title: "Engine Temperature",
        value:
          metrics.engineTemperature,
        unit: "°C",
        description:
          "Live engine thermal condition.",
        icon: Thermometer,
        accent: "rose",
      },

      {
        title: "Battery Voltage",
        value:
          metrics.batteryVoltage,
        unit: "V",
        description:
          "Live electrical system voltage.",
        icon: BatteryCharging,
        accent: "cyan",
      },

      {
        title: "Fuel Level",
        value:
          metrics.fuelLevel,
        unit: "%",
        description:
          "Current fuel reserve.",
        icon: Fuel,
        accent: "amber",
      },

      {
        title: "Oil Level",
        value:
          metrics.oilLevel,
        unit: "%",
        description:
          "Current oil reserve.",
        icon: Droplets,
        accent: "emerald",
      },

      {
        title: "Coolant Temperature",
        value:
          metrics.coolantTemperature,
        unit: "°C",
        description:
          "Live cooling system temperature.",
        icon: Waves,
        accent: "violet",
      },

      {
        title: "Tire Pressure",
        value:
          metrics.tirePressure,
        unit: "PSI",
        description:
          "Live tire pressure reading.",
        icon: CircleGauge,
        accent: "cyan",
      },

      {
        title: "Engine RPM",
        value:
          metrics.rpm,
        unit: "RPM",
        description:
          "Live engine rotational speed.",
        icon: Activity,
        accent: "amber",
      },

      {
        title: "Vehicle Speed",
        value:
          metrics.speed,
        unit: "km/h",
        description:
          "Current vehicle speed.",
        icon: GaugeCircle,
        accent: "cyan",
      },

      {
        title: "Odometer",
        value:
          metrics.odometer.toLocaleString(),
        unit: "km",
        description:
          "Total recorded lifetime distance.",
        icon: TimerReset,
        accent: "violet",
      },

      {
        title: "Last Service Date",
        value:
          metrics.lastServiceDate,
        unit: "",
        description:
          "Last recorded service.",
        icon: CalendarClock,
        accent: "emerald",
      },

      {
        title: "Remaining Range",
        value:
          metrics.remainingRange,
        unit: "km",
        description:
          "Estimated remaining range.",
        icon: Radar,
        accent: "cyan",
      },

    ];

  }, [metrics, isEV]);



  /* =======================================================
     DASHBOARD
     ======================================================= */

  const dashboardPage = (

    <div className="space-y-6">

      <div className="grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">

        <CircularHealthScore
          score={metrics.healthScore}
          status={metrics.status}
        />

        <VehicleInfoCard
          vehicle={vehicleInfo || {}}
        />

      </div>


      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

        {stats
          .slice(0, 8)
          .map((stat) => (

            <StatCard
              key={stat.title}
              {...stat}
              loading={loading}
            />

          ))}

      </div>


      <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">

        <LineChartCard
          title="Vehicle Health Trend"
          subtitle="Live Fusion Agent health score"
          data={history}
          dataKey="healthTrend"
          color="#2563EB"
          type="area"
        />

        <AIDiagnosisCard
          metrics={metrics}
        />

      </div>

    </div>
  );


  /* =======================================================
     LIVE MONITORING
     ======================================================= */

  const livePage = (

    <div className="space-y-6">

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">

        <Gauge
          label="Speedometer"
          value={metrics.speed}
          min={0}
          max={vehicleProfile.limits.speed}
          unit="km/h"
          color="#2563EB"
          subtitle={`Live ${vehicleProfile.name} telemetry`}
        />

        {isEV ? (

          <>

            <Gauge
              label="Motor RPM"
              value={metrics.motorRpm}
              min={vehicleProfile.limits.motorRpm.min}
              max={vehicleProfile.limits.motorRpm.max}
              unit="RPM"
              color="#f59e0b"
              subtitle="Electric motor telemetry"
            />

            <Gauge
              label="Battery Temperature"
              value={metrics.batteryTemperature}
              min={vehicleProfile.limits.batteryTemperature.min}
              max={vehicleProfile.limits.batteryTemperature.max}
              unit="°C"
              color="#f43f5e"
              subtitle="Battery thermal telemetry"
            />

            <Gauge
              label="Battery Voltage"
              value={metrics.batteryVoltage}
              min={vehicleProfile.limits.batteryVoltage.min}
              max={vehicleProfile.limits.batteryVoltage.max}
              unit="V"
              color="#10B981"
              subtitle="High-voltage battery telemetry"
            />

          </>

        ) : (

          <>

            <Gauge
              label="Engine RPM"
              value={metrics.rpm}
              min={vehicleProfile.limits.rpm.min}
              max={vehicleProfile.limits.rpm.max}
              unit="RPM"
              color="#f59e0b"
              subtitle="Live engine telemetry"
            />

            <Gauge
              label="Engine Temperature"
              value={metrics.engineTemperature}
              min={vehicleProfile.limits.engineTemperature.min}
              max={vehicleProfile.limits.engineTemperature.max}
              unit="°C"
              color="#f43f5e"
              subtitle="Live thermal telemetry"
            />

            <Gauge
              label="Battery Gauge"
              value={metrics.batteryVoltage}
              min={vehicleProfile.limits.batteryVoltage.min}
              max={vehicleProfile.limits.batteryVoltage.max}
              unit="V"
              color="#10B981"
              subtitle="Live electrical telemetry"
            />

          </>

        )}

      </div>


      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">

        {stats
          .slice(0, 4)
          .map((stat) => (

            <StatCard
              key={stat.title}
              {...stat}
              loading={loading}
            />

          ))}

      </div>


      <div className="grid gap-6 xl:grid-cols-2">

        {isEV ? (

          <>

            <LineChartCard
              title="Battery Temperature History"
              subtitle="Live EV battery thermal telemetry"
              data={history}
              dataKey="batteryTemperature"
              color="#f43f5e"
              type="line"
            />

            <LineChartCard
              title="Motor RPM Trend"
              subtitle="Electric motor response"
              data={history}
              dataKey="motorRpm"
              color="#f59e0b"
              type="line"
            />

          </>

        ) : (

          <>

            <LineChartCard
              title="Engine Temperature History"
              subtitle="Live backend telemetry"
              data={history}
              dataKey="engineTemperature"
              color="#f43f5e"
              type="line"
            />

            <LineChartCard
              title="RPM Trend"
              subtitle="Live engine response"
              data={history}
              dataKey="rpm"
              color="#f59e0b"
              type="line"
            />

          </>

        )}

      </div>

    </div>
  );



 /* =======================================================
   AI INSIGHTS
   ======================================================= */

const fusion = metrics.fusionAnalysis || {};
const behavior = metrics.behaviorAnalysis || {};
const sensor = metrics.sensorAnalysis || {};

const finalStatus =
  fusion.final_status || metrics.status || "Healthy";

const combinedRisk =
  fusion.combined_risk ?? 0;

const alignmentRisk =
  fusion.alignment_risk ?? 0;

const mlPrediction =
  behavior.ml_alignment_prediction || "Analyzing";

const mlConfidence =
  behavior.ml_alignment_probability ?? 0;

const riskText = (risk) =>
  risk >= 70
    ? "!text-red-400"
    : risk >= 40
    ? "!text-amber-400"
    : "!text-emerald-400";

const riskBar = (risk) =>
  risk >= 70
    ? "bg-red-400"
    : risk >= 40
    ? "bg-amber-400"
    : "bg-emerald-400";

const statusStyle = (status) => {
  const value = String(status).toLowerCase();

  if (
    value.includes("critical") ||
    value.includes("high risk") ||
    value.includes("issue")
  ) {
    return "border-red-400/30 bg-red-400/10 !text-red-400";
  }

  if (
    value.includes("warning") ||
    value.includes("moderate")
  ) {
    return "border-amber-400/30 bg-amber-400/10 !text-amber-400";
  }

  return "border-emerald-400/30 bg-emerald-400/10 !text-emerald-400";
};

const insightCard =
  "rounded-3xl border border-slate-700/70 bg-[#172033] p-6 shadow-lg shadow-black/10";

const progress = (value) => `${Math.max(0, Math.min(100, Number(value) || 0))}%`;

const insightsPage = (
  <div className="space-y-6">

    {/* TOP SUMMARY */}

    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

      <div className={insightCard}>
        <div className="flex items-start justify-between">
          <div>
            <p className="!text-slate-400 text-xs font-semibold uppercase tracking-[0.22em]">
              Final Status
            </p>

            <div
              className={`mt-7 inline-flex items-center rounded-full border px-4 py-2 text-sm font-semibold ${statusStyle(finalStatus)}`}
            >
              <span className="mr-2 h-2 w-2 rounded-full bg-current" />
              {finalStatus}
            </div>

            <p className="mt-4 !text-slate-500 text-xs">
              Fusion Agent decision
            </p>
          </div>

          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500/10">
            <BrainCircuit className="h-5 w-5 !text-blue-400" />
          </div>
        </div>
      </div>


      <div className={insightCard}>
        <div className="flex items-start justify-between">
          <div className="w-full">
            <p className="!text-slate-400 text-xs font-semibold uppercase tracking-[0.22em]">
              Combined Risk
            </p>

            <div className="mt-7 flex items-end gap-2">
              <p className={`!text-4xl font-bold ${riskText(combinedRisk)}`}>
                {combinedRisk}%
              </p>
              <span className="mb-1 !text-slate-500 text-xs">
                overall
              </span>
            </div>

            <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-slate-800">
              <div
                className={`h-full rounded-full transition-all duration-700 ${riskBar(combinedRisk)}`}
                style={{ width: progress(combinedRisk) }}
              />
            </div>
          </div>

          <div className="ml-4 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-500/10">
            <Radar className="h-5 w-5 !text-blue-400" />
          </div>
        </div>
      </div>


      <div className={insightCard}>
        <div className="flex items-start justify-between">
          <div className="w-full">
            <p className="!text-slate-400 text-xs font-semibold uppercase tracking-[0.22em]">
              Alignment Risk
            </p>

            <div className="mt-7 flex items-end justify-between gap-3">
              <p className={`!text-4xl font-bold ${riskText(alignmentRisk)}`}>
                {alignmentRisk}%
              </p>

              <span className={`mb-1 text-xs font-semibold ${riskText(alignmentRisk)}`}>
                {fusion.alignment_status || "Low Risk"}
              </span>
            </div>

            <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-slate-800">
              <div
                className={`h-full rounded-full transition-all duration-700 ${riskBar(alignmentRisk)}`}
                style={{ width: progress(alignmentRisk) }}
              />
            </div>
          </div>

          <div className="ml-4 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-500/10">
            <Wrench className="h-5 w-5 !text-blue-400" />
          </div>
        </div>
      </div>


      <div className={insightCard}>
        <div className="flex items-start justify-between">
          <div>
            <p className="!text-slate-400 text-xs font-semibold uppercase tracking-[0.22em]">
              ML Prediction
            </p>

            <div
              className={`mt-7 inline-flex rounded-full border px-4 py-2 text-sm font-semibold ${statusStyle(mlPrediction)}`}
            >
              {mlPrediction}
            </div>

            <div className="mt-4 flex items-center justify-between gap-5">
              <span className="!text-slate-500 text-xs">
                ML confidence
              </span>

              <span className="!text-slate-200 text-sm font-bold">
                {mlConfidence}%
              </span>
            </div>
          </div>

          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500/10">
            <Cpu className="h-5 w-5 !text-blue-400" />
          </div>
        </div>
      </div>

    </div>


    {/* EXPLANATION + RISK PROFILE */}

    <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1.15fr_0.85fr]">

      <div className={`${insightCard} min-h-[360px]`}>
        <div className="flex items-center justify-between">
          <div>
            <h2 className="!text-slate-100 text-base font-semibold uppercase tracking-[0.22em]">
              AI Explanation
            </h2>

            <p className="mt-2 !text-slate-400 text-sm">
              Live recommendations from the Fusion Agent
            </p>
          </div>

          <BrainCircuit className="h-5 w-5 !text-blue-400" />
        </div>

        <div className="mt-6 rounded-2xl border border-blue-400/20 bg-blue-500/5 p-5">
          <p className="!text-slate-300 text-sm leading-6">
            {fusion.primary_concern ||
              "No major abnormality detected."}
          </p>
        </div>

        <div className="mt-6">
          <p className="!text-slate-500 text-xs font-semibold uppercase tracking-[0.18em]">
            Recommended Actions
          </p>

          <div className="mt-3 space-y-3">
            {(fusion.recommendations?.length
              ? fusion.recommendations
              : metrics.recommendations || []
            ).length > 0 ? (
              (fusion.recommendations?.length
                ? fusion.recommendations
                : metrics.recommendations || []
              ).map((item, index) => (
                <div
                  key={index}
                  className="flex items-start gap-3 rounded-xl border border-slate-700/70 bg-slate-950/40 p-4"
                >
                  <Wrench className="mt-0.5 h-4 w-4 shrink-0 !text-blue-400" />

                  <p className="!text-slate-300 text-sm leading-6">
                    {item}
                  </p>
                </div>
              ))
            ) : (
              <p className="!text-slate-500 text-sm">
                No recommendations available.
              </p>
            )}
          </div>
        </div>
      </div>


      <div className={`${insightCard} min-h-[360px]`}>
        <div className="flex items-center justify-between">
          <div>
            <h2 className="!text-slate-100 text-base font-semibold uppercase tracking-[0.22em]">
              Risk Profile
            </h2>

            <p className="mt-2 !text-slate-400 text-sm">
              Multi-agent diagnostic scoring
            </p>
          </div>

          <Radar className="h-5 w-5 !text-blue-400" />
        </div>

        <div className="mt-6 rounded-2xl border border-slate-700/70 bg-slate-950/40 p-5">
          <div className="flex items-center justify-between">
            <span className="!text-slate-400 text-sm">
              Confidence
            </span>

            <span className="!text-blue-400 text-2xl font-bold">
              {mlConfidence}%
            </span>
          </div>

          <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-800">
            <div
              className="h-full rounded-full bg-blue-400 transition-all duration-700"
              style={{ width: progress(mlConfidence) }}
            />
          </div>
        </div>

        <div className="mt-3 rounded-2xl border border-slate-700/70 bg-slate-950/40 p-5">
          <div className="flex items-center justify-between">
            <span className="!text-slate-400 text-sm">
              Risk Level
            </span>

            <span
              className={`rounded-full border px-3 py-1 text-xs font-semibold ${statusStyle(finalStatus)}`}
            >
              {finalStatus}
            </span>
          </div>
        </div>

        <div
          className={`mt-3 rounded-2xl border p-5 ${
            alignmentRisk >= 70
              ? "border-red-400/20 bg-red-400/5"
              : combinedRisk >= 40
              ? "border-amber-400/20 bg-amber-400/5"
              : "border-emerald-400/20 bg-emerald-400/5"
          }`}
        >
          <p
            className={`text-sm font-medium leading-6 ${
              alignmentRisk >= 70
                ? "!text-red-300"
                : combinedRisk >= 40
                ? "!text-amber-300"
                : "!text-emerald-300"
            }`}
          >
            {fusion.primary_concern ||
              "No major abnormality detected."}
          </p>
        </div>
      </div>

    </div>


    {/* AGENT BREAKDOWN */}

    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">

      {/* SENSOR */}

      <div className={insightCard}>
        <div className="flex items-center justify-between">
          <div>
            <h2 className="!text-slate-100 text-sm font-semibold uppercase tracking-[0.2em]">
              Sensor Agent
            </h2>

            <p className="mt-2 !text-slate-400 text-sm">
              Sensor risk analysis
            </p>
          </div>

          <Radar className="h-5 w-5 !text-blue-400" />
        </div>

        <div className="mt-6 flex items-end justify-between">
          <span className="!text-slate-400 text-sm">
            Overall Risk
          </span>

          <span className={`!text-2xl font-bold ${riskText(sensor.overall_risk ?? 0)}`}>
            {sensor.overall_risk ?? 0}%
          </span>
        </div>

        <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-800">
          <div
            className={`h-full rounded-full ${riskBar(sensor.overall_risk ?? 0)}`}
            style={{ width: progress(sensor.overall_risk ?? 0) }}
          />
        </div>

        <div className="mt-6 space-y-3">
          {Object.entries(sensor.risks || {}).map(
            ([name, value]) => (
              <div
                key={name}
                className="flex items-center justify-between"
              >
                <span className="!text-slate-400 text-sm capitalize">
                  {name.replaceAll("_", " ")}
                </span>

                <span className={`text-sm font-semibold ${riskText(value)}`}>
                  {value}%
                </span>
              </div>
            )
          )}
        </div>

        {sensor.warnings?.length > 0 && (
          <div className="mt-6 border-t border-slate-800 pt-5">
            <p className="!text-slate-500 text-xs font-semibold uppercase tracking-[0.18em]">
              Active Signals
            </p>

            <div className="mt-3 space-y-2">
              {sensor.warnings.slice(0, 3).map(
                (warning, index) => (
                  <div
                    key={index}
                    className="rounded-xl border border-amber-400/15 bg-amber-400/5 p-3 !text-amber-300 text-xs leading-5"
                  >
                    {warning}
                  </div>
                )
              )}
            </div>
          </div>
        )}
      </div>


      {/* BEHAVIOUR */}

      <div className={insightCard}>
        <div className="flex items-center justify-between">
          <div>
            <h2 className="!text-slate-100 text-sm font-semibold uppercase tracking-[0.2em]">
              Behaviour Agent
            </h2>

            <p className="mt-2 !text-slate-400 text-sm">
              Driving behaviour analysis
            </p>
          </div>

          <BrainCircuit className="h-5 w-5 !text-blue-400" />
        </div>

        <div className="mt-6 flex items-end justify-between">
          <span className="!text-slate-400 text-sm">
            Behaviour Risk
          </span>

          <span className={`!text-2xl font-bold ${riskText(behavior.overall_risk ?? 0)}`}>
            {behavior.overall_risk ?? 0}%
          </span>
        </div>

        <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-800">
          <div
            className={`h-full rounded-full ${riskBar(behavior.overall_risk ?? 0)}`}
            style={{ width: progress(behavior.overall_risk ?? 0) }}
          />
        </div>

        <div className="mt-6 space-y-3">
          {Object.entries(behavior.risks || {}).map(
            ([name, value]) => (
              <div
                key={name}
                className="flex items-center justify-between"
              >
                <span className="!text-slate-400 text-sm capitalize">
                  {name.replaceAll("_", " ")}
                </span>

                <span className={`text-sm font-semibold ${riskText(value)}`}>
                  {value}%
                </span>
              </div>
            )
          )}
        </div>

        <div className="mt-6 rounded-xl border border-blue-400/15 bg-blue-400/5 p-4">
          <div className="flex items-center justify-between">
            <span className="!text-slate-500 text-xs uppercase tracking-[0.16em]">
              ML Alignment
            </span>

            <span className="!text-blue-400 text-sm font-semibold">
              {mlConfidence}%
            </span>
          </div>

          <p className="mt-2 !text-slate-200 text-sm font-semibold">
            {mlPrediction}
          </p>

          {behavior.ml_analysis?.confidence && (
            <p className="mt-1 !text-slate-500 text-xs">
              Confidence: {behavior.ml_analysis.confidence}
            </p>
          )}
        </div>
      </div>


      {/* FUSION */}

      <div className={insightCard}>
        <div className="flex items-center justify-between">
          <div>
            <h2 className="!text-slate-100 text-sm font-semibold uppercase tracking-[0.2em]">
              Fusion Agent
            </h2>

            <p className="mt-2 !text-slate-400 text-sm">
              Final multi-agent decision
            </p>
          </div>

          <Cpu className="h-5 w-5 !text-blue-400" />
        </div>

        <div className="mt-6">
          <p className="!text-slate-400 text-sm">
            Combined Risk
          </p>

          <p className={`mt-1 !text-3xl font-bold ${riskText(fusion.combined_risk ?? 0)}`}>
            {fusion.combined_risk ?? 0}%
          </p>

          <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-800">
            <div
              className={`h-full rounded-full ${riskBar(fusion.combined_risk ?? 0)}`}
              style={{ width: progress(fusion.combined_risk ?? 0) }}
            />
          </div>
        </div>

        <div className="mt-6 space-y-3">
          {[
            ["AI Risk", fusion.ai_risk],
            ["Sensor Risk", fusion.sensor_risk],
            ["Behaviour Risk", fusion.behavior_risk],
            ["Alignment Risk", fusion.alignment_risk],
          ].map(([label, value]) => (
            <div
              key={label}
              className="flex items-center justify-between"
            >
              <span className="!text-slate-400 text-sm">
                {label}
              </span>

              <span className={`text-sm font-semibold ${riskText(value ?? 0)}`}>
                {value ?? 0}%
              </span>
            </div>
          ))}
        </div>

        <div className="mt-6 rounded-xl border border-slate-700/70 bg-slate-950/40 p-4">
          <p className="!text-slate-500 text-xs uppercase tracking-[0.16em]">
            Primary Decision
          </p>

          <p className="mt-2 !text-slate-300 text-sm leading-6">
            {fusion.primary_concern ||
              "No major abnormality detected."}
          </p>
        </div>

        {fusion.recommendations?.length > 0 && (
          <div className="mt-4">
            <p className="!text-slate-500 text-xs uppercase tracking-[0.16em]">
              Recommended Action
            </p>

            <p className="mt-2 !text-blue-300 text-xs leading-5">
              {fusion.recommendations[0]}
            </p>
          </div>
        )}
      </div>

    </div>


    {/* ACTIVE CONCERNS */}

    {fusion.concerns?.length > 0 && (
      <div className={insightCard}>
        <div className="flex items-center justify-between">
          <div>
            <h2 className="!text-slate-100 text-sm font-semibold uppercase tracking-[0.22em]">
              Active Concerns
            </h2>

            <p className="mt-2 !text-slate-400 text-sm">
              Signals contributing to the Fusion Agent decision
            </p>
          </div>

          <BellRing className="h-5 w-5 !text-amber-400" />
        </div>

        <div className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-2">
          {fusion.concerns.map((concern, index) => (
            <div
              key={index}
              className="rounded-xl border border-amber-400/15 bg-amber-400/5 p-4"
            >
              <div className="flex items-start gap-3">
                <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-amber-400" />

                <p className="!text-slate-300 text-sm leading-6">
                  {concern}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    )}

  </div>
);


  /* =======================================================
     ALERTS
     ======================================================= */

  const alertsPage = (

    <div className="space-y-6">

      <div className="grid gap-4 sm:grid-cols-3">

        <StatCard
          title="Critical Alerts"
          value={
            metrics.status === "Critical"
              ? 1
              : 0
          }
          description="Immediate attention required"
          icon={BellRing}
          accent="rose"
        />

        <StatCard
          title="Warnings"
          value={
            metrics.issues?.length || 0
          }
          description="Monitor and plan service soon"
          icon={ShieldCheck}
          accent="amber"
        />

        <StatCard
          title="Normal Notices"
          value={
            metrics.status === "Healthy"
              ? 1
              : 0
          }
          description="Routine service-level notifications"
          icon={Car}
          accent="cyan"
        />

      </div>


      {/* Real backend concerns */}

      {metrics.fusionAnalysis?.concerns?.length > 0 && (

        <GlassCard
          title="Live AI Alerts"
          subtitle="Generated by Sensor, Behaviour and Fusion Agents"
        >

          <div className="space-y-3">

            {metrics.fusionAnalysis.concerns.map(
              (concern, index) => (

                <div
                  key={index}
                  className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900"
                >
                  ⚠️ {concern}
                </div>

              )
            )}

          </div>

        </GlassCard>

      )}


      {/* Existing alerts */}

      <div className="space-y-4">

        {alerts.map((alert) => (

          <AlertCard
            key={alert.title}
            alert={alert}
          />

        ))}

      </div>

    </div>
  );


  /* =======================================================
     MAINTENANCE
     ======================================================= */

  const maintenancePage = (

    <div className="space-y-6">

      <div className="grid gap-6 xl:grid-cols-[1fr_1fr]">

        <MaintenanceTimeline
          services={upcomingServices}
          title="Upcoming Services"
          subtitle="Estimated cost, countdown, and replacement parts"
        />

        <MaintenanceTimeline
          services={serviceHistory}
          title="Previous Service History"
          subtitle="Completed maintenance timeline"
        />

      </div>

    </div>
  );


  /* =======================================================
     ANALYTICS
     ======================================================= */

  const analyticsPage = (

    <div className="space-y-6">

      <div className="grid gap-6 xl:grid-cols-2">

        {isEV ? (

          <>

            <LineChartCard
              title="Battery Temperature History"
              subtitle="EV battery thermal trend"
              data={history}
              dataKey="batteryTemperature"
              color="#f43f5e"
              type="line"
            />

            <LineChartCard
              title="Motor Temperature History"
              subtitle="Electric motor thermal trend"
              data={history}
              dataKey="motorTemperature"
              color="#a78bfa"
              type="line"
            />

            <LineChartCard
              title="Motor RPM Trend"
              subtitle="Electric motor response"
              data={history}
              dataKey="motorRpm"
              color="#f59e0b"
              type="line"
            />

            <LineChartCard
              title="Battery Voltage"
              subtitle="High-voltage battery stability"
              data={history}
              dataKey="batteryVoltage"
              color="#2563EB"
              type="line"
            />

          </>

        ) : (

          <>

            <LineChartCard
              title="Engine Temperature History"
              subtitle="Thermal trend over rolling intervals"
              data={history}
              dataKey="engineTemperature"
              color="#f43f5e"
              type="line"
            />

            <LineChartCard
              title="RPM Trend"
              subtitle="Engine response and power curve"
              data={history}
              dataKey="rpm"
              color="#f59e0b"
              type="line"
            />

            <LineChartCard
              title="Fuel Consumption"
              subtitle="Fuel level telemetry"
              data={history}
              dataKey="fuelConsumption"
              color="#10B981"
              type="area"
            />

            <LineChartCard
              title="Battery Voltage"
              subtitle="Charging stability profile"
              data={history}
              dataKey="batteryVoltage"
              color="#2563EB"
              type="line"
            />

          </>

        )}

        <LineChartCard
          title="Vehicle Health Trend"
          subtitle="Fusion Agent predictive score"
          data={history}
          dataKey="healthTrend"
          color="#2563EB"
          type="area"
        />

        <LineChartCard
          title="Monthly Maintenance Cost"
          subtitle="Estimated service spend"
          data={monthlyCosts.map(
            (item) => ({
              name: item.month,
              cost: item.cost,
            })
          )}
          dataKey="cost"
          color="#a78bfa"
          type="bar"
        />

      </div>

    </div>
  );



  /* =======================================================
     SETTINGS
     ======================================================= */

  const settingsPage = (

    <div className="space-y-6">

      <div className="grid gap-6 xl:grid-cols-[1.05fr_0.95fr]">

        <GlassCard
          title="User Profile"
          subtitle="Driver identity and preferences"
        >

          <div className="grid gap-4 md:grid-cols-2">

            {[
              [
                "Owner",
                user?.displayName ||
                  user?.email?.split("@")[0],
              ],

              [
                "Email",
                user?.email,
              ],

              [
                "Brand",
                vehicleInfo?.brand || "-",
              ],

              [
                "Model",
                vehicleInfo?.model || "-",
              ],

              [
                "Year",
                vehicleInfo?.year || "-",
              ],

              [
                "Fuel",
                vehicleInfo?.fuel || "-",
              ],

              [
                "Vehicle Type",
                vehicleType,
              ],

            ].map(
              ([label, value]) => (

                <div
                  key={label}
                  className="rounded-2xl border border-slate-100 bg-slate-50 p-4"
                >

                  <p className="text-xs uppercase tracking-[0.24em] text-slate-400">
                    {label}
                  </p>

                  <p className="mt-3 text-sm font-medium text-[#0F172A]">
                    {value}
                  </p>

                </div>

              )
            )}

          </div>

        </GlassCard>


        <VehicleInfoCard
          vehicle={vehicleInfo || {}}
        />

      </div>


      <div className="grid gap-6 xl:grid-cols-3">


        <GlassCard
          title="Notification Preferences"
          subtitle="Alerts and smart reminders"
        >

          <div className="space-y-3">

            {[
              "Critical alerts push enabled",
              "Weekly maintenance digest",
              "AI prediction summaries",
              "Battery anomaly warnings",
            ].map((item) => (

              <div
                key={item}
                className="flex items-center justify-between rounded-2xl border border-slate-100 bg-slate-50 px-4 py-3"
              >

                <span className="text-sm text-slate-600">
                  {item}
                </span>

                <ToggleLeft className="h-8 w-8 text-[#2563EB]" />

              </div>

            ))}

          </div>

        </GlassCard>


        <GlassCard
          title="Theme Control"
          subtitle="Dark / light presentation preference"
        >

          <button
            onClick={() =>
              setTheme(
                (current) =>
                  current === "dark"
                    ? "light"
                    : "dark"
              )
            }
            className="flex w-full items-center justify-between rounded-2xl border border-slate-200 bg-slate-50 px-4 py-4 text-left transition hover:border-[#2563EB]/30 hover:bg-[#2563EB]/5"
          >

            <div>

              <p className="text-sm font-semibold text-[#0F172A]">
                Theme Toggle
              </p>

              <p className="mt-1 text-sm text-slate-500">
                Current mode: {theme}
              </p>

            </div>

            <div className="rounded-full bg-[#2563EB]/10 px-3 py-1 text-xs text-[#2563EB]">
              UI demo only
            </div>

          </button>

        </GlassCard>


        <GlassCard
          title="Connected Devices"
          subtitle="Linked cabin and diagnostic devices"
        >

          <div className="space-y-3">

            {connectedDevices.map(
              (device) => (

                <div
                  key={device.name}
                  className="flex items-center justify-between rounded-2xl border border-slate-100 bg-slate-50 px-4 py-3"
                >

                  <div className="flex items-center gap-3">

                    <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#2563EB]/10 text-[#2563EB]">

                      <Smartphone className="h-4 w-4" />

                    </div>

                    <div>

                      <p className="text-sm font-medium text-[#0F172A]">
                        {device.name}
                      </p>

                      <p className="text-xs text-slate-400">
                        Device health synchronized
                      </p>

                    </div>

                  </div>

                  <StatusBadge
                    label={
                      device.status === "Standby"
                        ? "Normal"
                        : "Healthy"
                    }
                  />

                </div>

              )
            )}

          </div>

        </GlassCard>

      </div>

    </div>
  );


  /* =======================================================
     PAGE CONTENT
     ======================================================= */

  const pageContent = {

    dashboard:
      dashboardPage,

    live:
      livePage,

    insights:
      insightsPage,

    alerts:
      alertsPage,

    maintenance:
      maintenancePage,

    analytics:
      analyticsPage,

    settings:
      settingsPage,

  };


  /* =======================================================
     AUTH LOADING
     ======================================================= */

  if (checkingAuth) {

    return (

      <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC]">

        <div className="flex flex-col items-center gap-4">

          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#2563EB] shadow-lg shadow-blue-600/20">

            <Car className="h-7 w-7 text-white animate-pulse" />

          </div>

          <div className="h-1.5 w-40 overflow-hidden rounded-full bg-slate-200">

            <div className="h-full w-1/2 animate-[loadingBar_1.2s_ease-in-out_infinite] rounded-full bg-[#2563EB]" />

          </div>

          <p className="text-sm font-medium text-slate-500">
            Loading AutoVital AI...
          </p>

        </div>


        <style>
          {`
            @keyframes loadingBar {
              0% {
                transform: translateX(-100%);
              }

              100% {
                transform: translateX(200%);
              }
            }
          `}
        </style>

      </div>

    );

  }


  /* =======================================================
     LOGIN
     ======================================================= */

  if (!user) {

    return <Login />;

  }


  /* =======================================================
     VEHICLE LOADING
     ======================================================= */

  if (checkingVehicle) {

    return (

      <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC]">

        <div className="flex flex-col items-center gap-4">

          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#10B981] shadow-lg shadow-emerald-600/20">

            <Car className="h-7 w-7 text-white animate-pulse" />

          </div>

          <p className="text-sm font-medium text-slate-500">
            Loading your vehicle...
          </p>

        </div>

      </div>

    );

  }


  /* =======================================================
     CHOOSE VEHICLE
     ======================================================= */

  if (!vehicleSelected) {

    return (

      <ChooseVehicle
        onComplete={() =>
          setVehicleSelected(true)
        }
      />

    );

  }


  /* =======================================================
     MAIN APPLICATION
     ======================================================= */

  return (

    <div
      className={`
        min-h-screen
        transition-colors
        duration-300
        ${
          theme === "light"
            ? "bg-[#F8FAFC] text-[#0F172A]"
            : "bg-[#0F172A] text-slate-100"
        }
      `}
    >

      <Sidebar
        activePage={activePage}
        setActivePage={setActivePage}
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
      />


      <div className="md:pl-[290px]">

        <div className="min-h-screen">

          <Navbar
            title={pageTitles[activePage]}
            onOpenSidebar={() =>
              setMobileOpen(true)
            }
            user={user}
          />


          <main className="px-4 pb-10 md:px-8">


            {/* =================================================
                HERO
                ================================================= */}

            <div className="mb-6 rounded-3xl bg-gradient-to-r from-[#2563EB] to-[#1d4ed8] p-6 shadow-lg shadow-blue-600/15 sm:p-8">

              <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">


                <div>

                  <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-medium uppercase tracking-[0.2em] text-white/90">

                    <Sparkles className="h-3.5 w-3.5" />

                    {isEV
                      ? "AI-Powered EV Health Tracker"
                      : vehicleType === "DIESEL"
                      ? "AI-Powered Diesel Health Tracker"
                      : "AI-Powered Petrol Health Tracker"}

                  </div>


                  <h1 className="mt-3 text-2xl font-bold tracking-tight text-white sm:text-3xl">
                    {vehicleProfile.dashboardName}
                  </h1>


                  <p className="mt-2 max-w-3xl text-sm leading-6 text-white/75">

                    Intelligent Vehicle Health Monitoring —
                    live telemetry, predictive diagnostics,
                    behaviour analysis, alignment ML,
                    and multi-agent fusion in one connected cockpit.

                  </p>

                </div>


                <div className="grid gap-3 sm:grid-cols-3">


                  {/* HEALTH */}

                  <div className="rounded-2xl bg-white/10 px-4 py-3 backdrop-blur-sm ring-1 ring-white/15">

                    <p className="text-xs uppercase tracking-[0.24em] text-white/60">
                      Health
                    </p>

                    <p className="mt-2 text-xl font-semibold text-white">

                      {metrics.healthScore}%

                    </p>

                  </div>


                  {/* STATUS */}

                  <div className="rounded-2xl bg-white/10 px-4 py-3 backdrop-blur-sm ring-1 ring-white/15">

                    <p className="text-xs uppercase tracking-[0.24em] text-white/60">
                      Status
                    </p>

                    <div className="mt-2">

                      <StatusBadge
                        label={metrics.status}
                      />

                    </div>

                  </div>


                  {/* AI */}

                  <div className="rounded-2xl bg-white/10 px-4 py-3 backdrop-blur-sm ring-1 ring-white/15">

                    <p className="text-xs uppercase tracking-[0.24em] text-white/60">
                      AI Module
                    </p>

                    <p className="mt-2 flex items-center gap-1.5 text-xl font-semibold text-white">

                      <Zap className="h-4 w-4 text-[#10B981]" />

                      {metrics.status === "Offline"
                        ? "Offline"
                        : "Online"}

                    </p>

                  </div>

                </div>

              </div>

            </div>


            {/* =================================================
                CURRENT PAGE
                ================================================= */}

            {pageContent[activePage]}

          </main>

        </div>

      </div>

    </div>

  );
}


export default App;