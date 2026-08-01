import GlassCard from './GlassCard';

export default function VehicleInfoCard({ vehicle }) {
  console.log(vehicle);
  const rows = [
  ['Brand', vehicle?.brand],
  ['Model', vehicle?.model],
  ['Year', vehicle?.year],
  ['Fuel', vehicle?.fuel],
];

  return (
    <GlassCard title="Vehicle Information" subtitle="Premium connected car profile">
      <div className="grid gap-4 sm:grid-cols-2">
        {rows.map(([label, value]) => (
          <div key={label} className="rounded-2xl border border-white/8 bg-slate-900/45 p-4">
            <p className="text-xs uppercase tracking-[0.24em] text-slate-500">{label}</p>
            <p className="mt-3 text-sm font-medium text-slate-100">{value}</p>
          </div>
        ))}
      </div>
    </GlassCard>
  );
}
