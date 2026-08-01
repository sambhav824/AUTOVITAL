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
  HeartPulse,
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
} from 'lucide-react';
import AIDiagnosisCard from './components/AIDiagnosisCard';
import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';
import StatCard from './components/StatCard';
import CircularHealthScore from './components/CircularHealthScore';
import Gauge from './components/Gauge';
import GlassCard from './components/GlassCard';
import LineChartCard from './components/LineChartCard';
import AlertCard from './components/AlertCard';
import MaintenanceTimeline from './components/MaintenanceTimeline';
import VehicleInfoCard from './components/VehicleInfoCard';
import StatusBadge from './components/StatusBadge';
import {
  aiInsights,
  alerts,
  connectedDevices,
  monthlyCosts,
  serviceHistory,
  upcomingServices
} from "./data/mockData";
import { useSimulatedTelemetry } from './hooks/useSimulatedTelemetry';

const pageTitles = {
  dashboard: 'Dashboard Overview',
  live: 'Live Monitoring',
  insights: 'AI Insights',
  alerts: 'Alerts Center',
  maintenance: 'Maintenance Planner',
  analytics: 'Performance Analytics',
  settings: 'Settings',
};

function App() {
  const [vehicleInfo, setVehicleInfo] = useState(null);
  const [activePage, setActivePage] = useState('dashboard');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [theme, setTheme] = useState('dark');
  const [user, setUser] = useState(null);
const [checkingAuth, setCheckingAuth] = useState(true);
const [vehicleSelected, setVehicleSelected] = useState(false);
const [checkingVehicle, setCheckingVehicle] = useState(true);


useEffect(() => {
  const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
    setUser(currentUser);

    if (currentUser) {
      try {
      const docRef = doc(db, "vehicles", currentUser.uid);
const docSnap = await getDoc(docRef);

if (docSnap.exists()) {
  console.log("Vehicle Data:", docSnap.data());

  setVehicleSelected(true);
  setVehicleInfo(docSnap.data());
  console.log("Vehicle Data:", docSnap.data());
} else {
  console.log("No vehicle document found");
  setVehicleSelected(false);
}
      } catch (error) {
        console.error(error);
      }
    }

    setCheckingVehicle(false);
    setCheckingAuth(false);
  });

  return unsubscribe;
}, []);
  const { metrics, history, loading, derived } = useSimulatedTelemetry();

  const stats = useMemo(() => [
    { title: 'Engine Temperature', value: metrics.engineTemperature, unit: '°C', description: 'Within premium operating threshold.', icon: Thermometer, accent: 'rose' },
    { title: 'Battery Voltage', value: metrics.batteryVoltage, unit: 'V', description: 'Stable charging and standby delivery.', icon: BatteryCharging, accent: 'cyan' },
    { title: 'Fuel Level', value: metrics.fuelLevel, unit: '%', description: 'Projected for mixed city/highway usage.', icon: Fuel, accent: 'amber' },
    { title: 'Oil Level', value: metrics.oilLevel, unit: '%', description: 'Healthy lubricant reserve and pressure.', icon: Droplets, accent: 'emerald' },
    { title: 'Coolant Temperature', value: metrics.coolantTemperature, unit: '°C', description: 'Cooling loop running efficiently.', icon: Waves, accent: 'violet' },
    { title: 'Tire Pressure', value: metrics.tirePressure, unit: 'PSI', description: 'Slight variance detected on rear-left wheel.', icon: CircleGauge, accent: 'cyan' },
    { title: 'Engine RPM', value: metrics.rpm, unit: 'RPM', description: 'Adaptive throttle response in motion.', icon: Activity, accent: 'amber' },
    { title: 'Vehicle Speed', value: metrics.speed, unit: 'km/h', description: 'Current highway cruising pace.', icon: GaugeCircle, accent: 'cyan' },
    { title: 'Odometer', value: metrics.odometer.toLocaleString(), unit: 'km', description: 'Total recorded lifetime distance.', icon: TimerReset, accent: 'violet' },
    { title: 'Last Service Date', value: metrics.lastServiceDate, unit: '', description: 'Last premium scheduled workshop visit.', icon: CalendarClock, accent: 'emerald' },
    { title: 'Remaining Range', value: metrics.remainingRange, unit: 'km', description: 'AI-adjusted estimate based on drive pattern.', icon: Radar, accent: 'cyan' },
  ], [metrics]);

  const dashboardPage = (
    <div className="space-y-6">
      <div className="grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
        <CircularHealthScore score={metrics.healthScore} status={metrics.status} />
       
      <VehicleInfoCard vehicle={vehicleInfo || {}} />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.slice(0, 8).map((stat) => <StatCard key={stat.title} {...stat} loading={loading} />)}
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <LineChartCard title="Vehicle Health Trend" subtitle="7-point rolling vehicle wellness score" data={history} dataKey="healthTrend" color="#2563EB" type="area" />
      <AIDiagnosisCard metrics={metrics} />
      </div>
    </div>
  );

  const livePage = (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <Gauge label="Speedometer" value={metrics.speed} min={0} max={180} unit="km/h" color="#2563EB" subtitle="Auto-refresh every 3 seconds" />
        <Gauge label="RPM Gauge" value={metrics.rpm} min={0} max={7000} unit="RPM" color="#f59e0b" subtitle="Combustion and motor blend" />
        <Gauge label="Temperature Gauge" value={metrics.engineTemperature} min={40} max={120} unit="°C" color="#f43f5e" subtitle="Thermal stability overview" />
        <Gauge label="Battery Gauge" value={metrics.batteryVoltage} min={10} max={14} unit="V" color="#10B981" subtitle="Electrical confidence" />
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {stats.slice(0, 4).map((stat) => <StatCard key={stat.title} {...stat} />)}
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <LineChartCard title="Engine Temperature History" subtitle="Historical live telemetry" data={history} dataKey="engineTemperature" color="#f43f5e" type="line" />
        <LineChartCard title="RPM Trend" subtitle="Performance rhythm under load" data={history} dataKey="rpm" color="#f59e0b" type="line" />
      </div>
    </div>
  );

  const insightsPage = (
    <div className="space-y-6">
      <div className="grid gap-4 lg:grid-cols-2 2xl:grid-cols-4">
        {aiInsights.map((insight) => (
          <GlassCard key={insight.title} className="min-h-[180px]">
            <div className="flex h-full flex-col justify-between">
              <div className="flex items-center justify-between gap-4">
                <p className="text-xs uppercase tracking-[0.24em] text-slate-500">{insight.title}</p>
                <BrainCircuit className="h-5 w-5 text-[#2563EB]" />
              </div>
              <p className="mt-6 text-xl font-semibold leading-8 text-[#0F172A]">{insight.value}</p>
            </div>
          </GlassCard>
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
       <GlassCard
  title="AI Explanation"
  subtitle="Natural language interpretation from predictive engine"
>
  <div className="space-y-3">
    {metrics.recommendations && metrics.recommendations.length > 0 ? (
      metrics.recommendations.map((item, index) => (
        <div
          key={index}
          className="rounded-xl border border-[#2563EB]/15 bg-[#2563EB]/5 p-3 text-sm text-[#0F172A]"
        >
          {item}
        </div>
      ))
    ) : (
      <p className="text-sm text-slate-500">
        No recommendations available.
      </p>
    )}
  </div>
</GlassCard>

        <GlassCard title="Risk Profile" subtitle="Machine-learning diagnostic scoring">
          <div className="space-y-4">
            <div className="flex items-center justify-between rounded-2xl border border-slate-100 bg-slate-50 p-4">
              <span className="text-sm text-slate-500">Confidence Percentage</span>
              <span className="text-lg font-semibold text-[#2563EB]">{derived.confidence}%</span>
            </div>
            <div className="flex items-center justify-between rounded-2xl border border-slate-100 bg-slate-50 p-4">
              <span className="text-sm text-slate-500">Risk Level</span>
              <StatusBadge label={derived.riskLevel} />
            </div>
            <div className="rounded-2xl border border-[#10B981]/20 bg-[#10B981]/10 p-4 text-sm text-emerald-800">
              Next best action: inspect brake pads, top up tire pressure, and keep battery terminals clean before the next long trip.
            </div>
          </div>
        </GlassCard>
      </div>
    </div>
  );

  const alertsPage = (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard title="Critical Alerts" value={1} description="Immediate attention required" icon={BellRing} accent="rose" />
        <StatCard title="Warnings" value={2} description="Monitor and plan service soon" icon={ShieldCheck} accent="amber" />
        <StatCard title="Normal Notices" value={2} description="Routine service-level notifications" icon={Car} accent="cyan" />
      </div>
      <div className="space-y-4">
        {alerts.map((alert) => <AlertCard key={alert.title} alert={alert} />)}
      </div>
    </div>
  );

  const maintenancePage = (
    <div className="space-y-6">
      <div className="grid gap-6 xl:grid-cols-[1fr_1fr]">
        <MaintenanceTimeline services={upcomingServices} title="Upcoming Services" subtitle="Estimated cost, countdown, and replacement parts" />
        <MaintenanceTimeline services={serviceHistory} title="Previous Service History" subtitle="Completed maintenance timeline" />
      </div>
    </div>
  );

  const analyticsPage = (
    <div className="space-y-6">
      <div className="grid gap-6 xl:grid-cols-2">
        <LineChartCard title="Engine Temperature History" subtitle="Thermal trend over rolling intervals" data={history} dataKey="engineTemperature" color="#f43f5e" type="line" />
        <LineChartCard title="RPM Trend" subtitle="Engine response and power curve" data={history} dataKey="rpm" color="#f59e0b" type="line" />
        <LineChartCard title="Fuel Consumption" subtitle="Liters per 100 km projection" data={history} dataKey="fuelConsumption" color="#10B981" type="area" />
        <LineChartCard title="Battery Voltage" subtitle="Charging stability profile" data={history} dataKey="batteryVoltage" color="#2563EB" type="line" />
        <LineChartCard title="Vehicle Health Trend" subtitle="Overall predictive score" data={history} dataKey="healthTrend" color="#2563EB" type="area" />
        <LineChartCard title="Monthly Maintenance Cost" subtitle="Estimated service spend" data={monthlyCosts.map((item) => ({ name: item.month, cost: item.cost }))} dataKey="cost" color="#a78bfa" type="bar" />
      </div>
    </div>
  );

  const settingsPage = (
    <div className="space-y-6">
      <div className="grid gap-6 xl:grid-cols-[1.05fr_0.95fr]">
        <GlassCard title="User Profile" subtitle="Driver identity and preferences">
          <div className="grid gap-4 md:grid-cols-2">
           {[
  ["Owner", user?.displayName || user?.email?.split("@")[0]],
  ["Email", user?.email],
  ["Brand", vehicleInfo?.brand || "-"],
  ["Model", vehicleInfo?.model || "-"],
  ["Year", vehicleInfo?.year || "-"],
  ["Fuel", vehicleInfo?.fuel || "-"],
].map(([label, value]) => (
              <div key={label} className="rounded-2xl border border-slate-100 bg-slate-50 p-4">
                <p className="text-xs uppercase tracking-[0.24em] text-slate-400">{label}</p>
                <p className="mt-3 text-sm font-medium text-[#0F172A]">{value}</p>
              </div>
            ))}
          </div>
        </GlassCard>

       <VehicleInfoCard vehicle={vehicleInfo || {}} />
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <GlassCard title="Notification Preferences" subtitle="Alerts and smart reminders">
          <div className="space-y-3">
            {['Critical alerts push enabled', 'Weekly maintenance digest', 'AI prediction summaries', 'Battery anomaly warnings'].map((item) => (
              <div key={item} className="flex items-center justify-between rounded-2xl border border-slate-100 bg-slate-50 px-4 py-3">
                <span className="text-sm text-slate-600">{item}</span>
                <ToggleLeft className="h-8 w-8 text-[#2563EB]" />
              </div>
            ))}
          </div>
        </GlassCard>

        <GlassCard title="Theme Control" subtitle="Dark / light presentation preference">
          <button
            onClick={() => setTheme((current) => current === 'dark' ? 'light' : 'dark')}
            className="flex w-full items-center justify-between rounded-2xl border border-slate-200 bg-slate-50 px-4 py-4 text-left transition hover:border-[#2563EB]/30 hover:bg-[#2563EB]/5"
          >
            <div>
              <p className="text-sm font-semibold text-[#0F172A]">Theme Toggle</p>
              <p className="mt-1 text-sm text-slate-500">Current mode: {theme}</p>
            </div>
            <div className="rounded-full bg-[#2563EB]/10 px-3 py-1 text-xs text-[#2563EB]">UI demo only</div>
          </button>
        </GlassCard>

        <GlassCard title="Connected Devices" subtitle="Linked cabin and diagnostic devices">
          <div className="space-y-3">
            {connectedDevices.map((device) => (
              <div key={device.name} className="flex items-center justify-between rounded-2xl border border-slate-100 bg-slate-50 px-4 py-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#2563EB]/10 text-[#2563EB]">
                    <Smartphone className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-[#0F172A]">{device.name}</p>
                    <p className="text-xs text-slate-400">Device health synchronized</p>
                  </div>
                </div>
                <StatusBadge label={device.status === 'Standby' ? 'Normal' : 'Healthy'} />
              </div>
            ))}
          </div>
        </GlassCard>
      </div>
    </div>
  );

  const pageContent = {
    dashboard: dashboardPage,
    live: livePage,
    insights: insightsPage,
    alerts: alertsPage,
    maintenance: maintenancePage,
    analytics: analyticsPage,
    settings: settingsPage,
  };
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
        <p className="text-sm font-medium text-slate-500">Loading AutoVital AI...</p>
      </div>
      <style>{`@keyframes loadingBar { 0% { transform: translateX(-100%); } 100% { transform: translateX(200%); } }`}</style>
    </div>
  );
}

if (!user) {
  return <Login />;
}

if (checkingVehicle) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC]">
      <div className="flex flex-col items-center gap-4">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#10B981] shadow-lg shadow-emerald-600/20">
          <Car className="h-7 w-7 text-white animate-pulse" />
        </div>
        <p className="text-sm font-medium text-slate-500">Loading your vehicle...</p>
      </div>
    </div>
  );
}

if (!vehicleSelected) {
  return (
    <ChooseVehicle
      onComplete={() => setVehicleSelected(true)}
    />
  );
}
  return (
    <div className={`min-h-screen transition-colors duration-300 ${theme === 'light' ? 'bg-[#F8FAFC] text-[#0F172A]' : 'bg-[#0F172A] text-slate-100'}`}>
      <Sidebar activePage={activePage} setActivePage={setActivePage} mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} />
      <div className="md:pl-[290px]">
        <div className="min-h-screen">
         <Navbar
  title={pageTitles[activePage]}
  onOpenSidebar={() => setMobileOpen(true)}
  user={user}
/>
          <main className="px-4 pb-10 md:px-8">
            <div className="mb-6 rounded-3xl bg-gradient-to-r from-[#2563EB] to-[#1d4ed8] p-6 shadow-lg shadow-blue-600/15 sm:p-8">
              <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
                <div>
                  <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-medium uppercase tracking-[0.2em] text-white/90">
                    <Sparkles className="h-3.5 w-3.5" />
                    AI-Powered Vehicle Health Tracker
                  </div>
                  <h1 className="mt-3 text-2xl font-bold tracking-tight text-white sm:text-3xl">AutoVital AI</h1>
                  <p className="mt-2 max-w-3xl text-sm leading-6 text-white/75">
                    Intelligent Vehicle Health Monitoring — live telemetry, predictive diagnostics, and premium reporting in one connected cockpit.
                  </p>
                </div>
                <div className="grid gap-3 sm:grid-cols-3">
                  <div className="rounded-2xl bg-white/10 px-4 py-3 backdrop-blur-sm ring-1 ring-white/15">
                    <p className="text-xs uppercase tracking-[0.24em] text-white/60">Health</p>
                    <p className="mt-2 text-xl font-semibold text-white">{metrics.healthScore}%</p>
                  </div>
                  <div className="rounded-2xl bg-white/10 px-4 py-3 backdrop-blur-sm ring-1 ring-white/15">
                    <p className="text-xs uppercase tracking-[0.24em] text-white/60">Status</p>
                    <div className="mt-2"><StatusBadge label={metrics.status} /></div>
                  </div>
                  <div className="rounded-2xl bg-white/10 px-4 py-3 backdrop-blur-sm ring-1 ring-white/15">
                    <p className="text-xs uppercase tracking-[0.24em] text-white/60">AI Module</p>
                    <p className="mt-2 flex items-center gap-1.5 text-xl font-semibold text-white">
                      <Zap className="h-4 w-4 text-[#10B981]" />
                      Online
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {pageContent[activePage]}
          </main>
        </div>
      </div>
    </div>
  );
}

export default App;