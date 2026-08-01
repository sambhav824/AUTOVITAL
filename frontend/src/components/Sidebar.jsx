import { Activity, AlertTriangle, Bot, Gauge, LayoutDashboard, Settings, Wrench, BarChart3, CarFront } from 'lucide-react';
import { navItems } from '../data/mockData';

const iconMap = {
  dashboard: LayoutDashboard,
  live: Activity,
  insights: Bot,
  alerts: AlertTriangle,
  maintenance: Wrench,
  analytics: BarChart3,
  settings: Settings,
};

export default function Sidebar({ activePage, setActivePage, mobileOpen, setMobileOpen }) {
  return (
    <>
      <div className={`fixed inset-0 z-30 bg-slate-950/70 backdrop-blur-sm transition md:hidden ${mobileOpen ? 'opacity-100' : 'pointer-events-none opacity-0'}`} onClick={() => setMobileOpen(false)} />
      <aside className={`fixed left-0 top-0 z-40 flex h-full w-[290px] flex-col border-r border-white/10 bg-slate-950/80 p-5 backdrop-blur-2xl transition-transform duration-300 md:translate-x-0 ${mobileOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="glass-panel mb-8 rounded-3xl p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-400 via-sky-500 to-indigo-500 shadow-lg shadow-cyan-500/20">
              <CarFront className="h-6 w-6 text-white" />
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.28em] text-slate-400">AI Mobility</p>
              <h1 className="text-lg font-semibold text-white">Vehicle Health Tracker</h1>
            </div>
          </div>
        </div>

        <nav className="space-y-2">
          {navItems.map((item) => {
            const Icon = iconMap[item.id] || Gauge;
            const active = activePage === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setActivePage(item.id);
                  setMobileOpen(false);
                }}
                className={`group flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-left transition ${active ? 'bg-gradient-to-r from-cyan-500/20 to-blue-500/10 text-white ring-1 ring-cyan-300/20' : 'text-slate-400 hover:bg-white/5 hover:text-white'}`}
              >
                <Icon className={`h-5 w-5 transition ${active ? 'text-cyan-300' : 'text-slate-500 group-hover:text-cyan-300'}`} />
                <span className="font-medium">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="mt-auto rounded-3xl border border-cyan-400/15 bg-gradient-to-br from-cyan-500/10 via-slate-900/70 to-transparent p-4">
          <p className="text-xs uppercase tracking-[0.28em] text-cyan-200/70">Premium AI Monitor</p>
          <p className="mt-3 text-sm leading-6 text-slate-300">
            Real-time diagnostics, predictive maintenance, and elegant telemetry in one cockpit.
          </p>
        </div>
      </aside>
    </>
  );
}
