import StatusBadge from './StatusBadge';

export default function CircularHealthScore({ score, status }) {
  const radius = 74;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;

  return (
    <div className="glass-panel rounded-3xl p-6">
      <div className="mb-5 flex items-center justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Vehicle Health Score</p>
          <h3 className="mt-2 text-lg font-semibold text-white">AI Confidence Status</h3>
        </div>
        <StatusBadge label={status} />
      </div>

      <div className="flex flex-col items-center justify-center gap-4 md:flex-row md:justify-between">
        <div className="relative flex h-44 w-44 items-center justify-center">
          <svg viewBox="0 0 180 180" className="absolute inset-0 h-full w-full -rotate-90">
            <circle cx="90" cy="90" r={radius} fill="none" stroke="rgba(148,163,184,0.16)" strokeWidth="14" />
            <circle
              cx="90"
              cy="90"
              r={radius}
              fill="none"
              stroke="url(#scoreGradient)"
              strokeWidth="14"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={offset}
            />
            <defs>
              <linearGradient id="scoreGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#22d3ee" />
                <stop offset="100%" stopColor="#3b82f6" />
              </linearGradient>
            </defs>
          </svg>
          <div className="absolute inset-5 rounded-full border border-white/10 bg-slate-950/70 backdrop-blur-xl" />
          <div className="relative text-center">
            <p className="text-5xl font-bold tracking-tight text-white">{score}<span className="text-xl text-cyan-300">%</span></p>
            <p className="mt-2 text-sm text-slate-400">Optimal performance</p>
          </div>
        </div>

        <div className="max-w-xs space-y-3 text-sm text-slate-300">
          <p>
            Your vehicle is operating inside ideal thresholds, with only minor variance detected in tire pressure and battery idle voltage.
          </p>
          <div className="rounded-2xl border border-emerald-400/15 bg-emerald-500/10 p-4 text-emerald-200">
            Predictive model suggests low failure probability over the next 14 days.
          </div>
        </div>
      </div>
    </div>
  );
}
