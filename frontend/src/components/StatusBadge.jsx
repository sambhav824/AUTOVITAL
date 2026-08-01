const styles = {
  Healthy: 'bg-emerald-500/15 text-emerald-300 ring-emerald-400/20',
  Warning: 'bg-amber-500/15 text-amber-300 ring-amber-400/20',
  Critical: 'bg-rose-500/15 text-rose-300 ring-rose-400/20',
  Normal: 'bg-sky-500/15 text-sky-300 ring-sky-400/20',
  Low: 'bg-emerald-500/15 text-emerald-300 ring-emerald-400/20',
  Moderate: 'bg-amber-500/15 text-amber-300 ring-amber-400/20',
  High: 'bg-rose-500/15 text-rose-300 ring-rose-400/20',
};

export default function StatusBadge({ label }) {
  return (
    <span className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ring-1 ring-inset ${styles[label] || 'bg-slate-500/15 text-slate-200 ring-slate-400/20'}`}>
      {label}
    </span>
  );
}
