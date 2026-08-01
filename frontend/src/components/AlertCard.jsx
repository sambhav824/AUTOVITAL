import { AlertTriangle } from 'lucide-react';
import StatusBadge from './StatusBadge';

export default function AlertCard({ alert }) {
  return (
    <div className="glass-panel rounded-3xl p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-500/10 text-rose-300 ring-1 ring-rose-400/10">
            <AlertTriangle className="h-5 w-5" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <h4 className="text-lg font-semibold text-white">{alert.title}</h4>
              <StatusBadge label={alert.priority} />
            </div>
            <p className="mt-2 text-sm leading-6 text-slate-400">{alert.description}</p>
          </div>
        </div>
        <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-slate-400">{alert.time}</span>
      </div>
    </div>
  );
}
