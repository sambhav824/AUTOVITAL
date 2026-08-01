export const navItems = [
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'live', label: 'Live Monitoring' },
  { id: 'insights', label: 'AI Insights' },
  { id: 'alerts', label: 'Alerts' },
  { id: 'maintenance', label: 'Maintenance' },
  { id: 'analytics', label: 'Analytics' },
  { id: 'settings', label: 'Settings' },
];

export const baseMetrics = {
  healthScore: 94,
  status: 'Healthy',
  engineTemperature: 88,
  batteryVoltage: 12.6,
  fuelLevel: 72,
  oilLevel: 85,
  coolantTemperature: 91,
  tirePressure: 33,
  rpm: 2450,
  speed: 68,
  odometer: 48219,
  remainingRange: 386,
  lastServiceDate: '2026-06-14',
};

export const vehicleInfo = {
  model: 'Mercedes EQE 350+',
  vin: 'W1K2950121A483762',
  drivetrain: 'RWD Electric Hybrid Assist',
  firmware: 'VHT-OS 4.9.2',
  connectedDevices: 5,
  location: 'San Francisco, CA',
};

export const aiInsights = [
  {
    title: 'Vehicle Health Prediction',
    value: 'Excellent stability over next 14 days',
    tone: 'success',
  },
  {
    title: 'Possible Issues',
    value: 'Minor tire pressure drift on rear-left wheel',
    tone: 'warning',
  },
  {
    title: 'Confidence Percentage',
    value: '96.4%',
    tone: 'info',
  },
  {
    title: 'Maintenance Recommendation',
    value: 'Schedule brake pad inspection within 12 days',
    tone: 'warning',
  },
];

export const alerts = [
  {
    title: 'Engine Overheating',
    description: 'Cooling system has exceeded optimal variance for 3 minutes.',
    priority: 'Critical',
    time: '2 min ago',
  },
  {
    title: 'Low Battery',
    description: 'Battery voltage dipped below 12.1V during idle state.',
    priority: 'Warning',
    time: '24 min ago',
  },
  {
    title: 'Low Oil Level',
    description: 'Oil level trending downward faster than expected.',
    priority: 'Warning',
    time: '1 hr ago',
  },
  {
    title: 'Tire Pressure Low',
    description: 'Rear-left tire is 2 PSI under recommended pressure.',
    priority: 'Normal',
    time: '3 hrs ago',
  },
  {
    title: 'Brake Inspection Due',
    description: 'Brake system reached planned inspection threshold.',
    priority: 'Normal',
    time: 'Today',
  },
];

export const upcomingServices = [
  {
    title: 'Brake Pad Inspection',
    dueIn: '12 days',
    estimatedCost: '$180',
    parts: ['Front brake pads', 'Brake fluid top-up'],
  },
  {
    title: 'Battery Health Calibration',
    dueIn: '28 days',
    estimatedCost: '$95',
    parts: ['Battery diagnostics module'],
  },
  {
    title: 'Coolant System Flush',
    dueIn: '43 days',
    estimatedCost: '$240',
    parts: ['Coolant fluid', 'Reservoir seal'],
  },
];

export const serviceHistory = [
  {
    date: '2026-06-14',
    title: 'Annual Premium Service',
    detail: 'Oil refresh, software diagnostics, HVAC filter replacement.',
    cost: '$420',
  },
  {
    date: '2026-02-09',
    title: 'Tire Rotation & Balance',
    detail: '4-wheel balancing with rear tire pressure correction.',
    cost: '$135',
  },
  {
    date: '2025-10-22',
    title: 'Battery Inspection',
    detail: 'Terminal cleaning and power draw test.',
    cost: '$110',
  },
];

export const connectedDevices = [
  { name: 'Driver iPhone', status: 'Connected' },
  { name: 'OBD-II AI Module', status: 'Connected' },
  { name: 'Garage Hub', status: 'Connected' },
  { name: 'Wearable Key', status: 'Paired' },
  { name: 'Dashcam Cloud Sync', status: 'Standby' },
];

export const monthlyCosts = [
  { month: 'Jan', cost: 120 },
  { month: 'Feb', cost: 240 },
  { month: 'Mar', cost: 180 },
  { month: 'Apr', cost: 310 },
  { month: 'May', cost: 140 },
  { month: 'Jun', cost: 420 },
  { month: 'Jul', cost: 210 },
];

export const lineData = {
  engineTemperature: [82, 84, 86, 85, 88, 89, 88],
  rpm: [1800, 2100, 1950, 2480, 2375, 2650, 2450],
  fuelConsumption: [7.2, 7.0, 6.9, 7.4, 7.1, 6.8, 7.0],
  batteryVoltage: [12.4, 12.5, 12.6, 12.5, 12.7, 12.6, 12.6],
  healthTrend: [90, 91, 92, 93, 93, 94, 94],
};

export const chartTimeline = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
