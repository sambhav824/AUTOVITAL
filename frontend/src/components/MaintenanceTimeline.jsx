import GlassCard from './GlassCard';

export default function MaintenanceTimeline({ services, title, subtitle }) {
  return (
    <GlassCard title={title} subtitle={subtitle}>
      <div className="space-y-5">
        {services.map((service, index) => (
          <div key={`${service.title}-${service.date || service.dueIn}`} className="relative flex gap-4 pb-5 last:pb-0">
            {index !== services.length - 1 ? <div className="absolute left-[15px] top-9 h-full w-px bg-gradient-to-b from-cyan-400/40 to-transparent" /> : null}
            <div className="relative mt-1 h-8 w-8 rounded-full border border-cyan-300/30 bg-cyan-400/10 shadow-[0_0_18px_rgba(34,211,238,0.15)]" />
            <div className="flex-1 rounded-2xl border border-white/8 bg-slate-900/45 p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h4 className="text-base font-semibold text-white">{service.title}</h4>
                  <p className="mt-1 text-sm text-slate-400">{service.detail || `Next service in ${service.dueIn}`}</p>
                </div>
                <div className="text-right text-sm">
                  <p className="text-slate-300">{service.date || service.dueIn}</p>
                  <p className="mt-1 font-medium text-cyan-300">{service.cost || service.estimatedCost}</p>
                </div>
              </div>
              {service.parts ? <div className="mt-3 flex flex-wrap gap-2">{service.parts.map((part) => <span key={part} className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-slate-300">{part}</span>)}</div> : null}
            </div>
          </div>
        ))}
      </div>
    </GlassCard>
  );
}
