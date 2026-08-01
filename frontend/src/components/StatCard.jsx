import GlassCard from './GlassCard';

export default function StatCard({ title, value, unit, description, icon: Icon, accent = 'cyan', loading = false }) {
  const accentMap = {
    cyan: 'from-cyan-400/25 via-cyan-400/5 to-transparent text-cyan-300',
    emerald: 'from-emerald-400/25 via-emerald-400/5 to-transparent text-emerald-300',
    amber: 'from-amber-400/25 via-amber-400/5 to-transparent text-amber-300',
    rose: 'from-rose-400/25 via-rose-400/5 to-transparent text-rose-300',
    violet: 'from-violet-400/25 via-violet-400/5 to-transparent text-violet-300',
  };

  return (
    <GlassCard className={`relative overflow-hidden ${loading ? 'loading-shimmer' : ''}`}>
      <div className={`absolute inset-x-0 top-0 h-20 bg-gradient-to-br ${accentMap[accent] || accentMap.cyan} opacity-80`} />
      <div className="relative flex items-start justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.24em] text-slate-400">{title}</p>
          <div className="mt-3 flex items-end gap-2">
            <span className="text-3xl font-bold tracking-tight text-white">{value}</span>
            {unit ? <span className="pb-1 text-sm text-slate-400">{unit}</span> : null}
          </div>
          <p className="mt-3 text-sm text-slate-400">{description}</p>
        </div>
        {Icon ? (
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/10 bg-slate-950/70">
            <Icon className="h-5 w-5 text-cyan-300" />
          </div>
        ) : null}
      </div>
    </GlassCard>
  );
}
