import GlassCard from './GlassCard';

export default function VehicleInfoCard({ vehicle }) {
  const rows = [
    ['Brand', vehicle?.brand || 'Loading...'],
    ['Model', vehicle?.model || 'Loading...'],
    ['Year', vehicle?.year || 'Loading...'],
    ['Fuel', vehicle?.fuel || 'Loading...'],
  ];

  return (
    <GlassCard
      title="Vehicle Information"
      subtitle="Your connected vehicle profile"
    >
      <div className="grid gap-4 sm:grid-cols-2">
        {rows.map(([label, value]) => (
          <div
            key={label}
            className="rounded-2xl border border-white/10 bg-slate-900/45 p-4"
          >
            <p className="text-xs uppercase tracking-[0.24em] text-slate-500">
              {label}
            </p>

            <p className="mt-3 text-sm font-semibold text-white">
              {value}
            </p>
          </div>
        ))}
      </div>
    </GlassCard>
  );
}