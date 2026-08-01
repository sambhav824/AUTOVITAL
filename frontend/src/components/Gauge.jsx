export default function Gauge({ label, value, min = 0, max = 100, unit = '', color = '#22d3ee', size = 190, subtitle }) {
  const stroke = 14;
  const radius = (size - stroke) / 2;
  const circumference = Math.PI * radius;
  const ratio = Math.min(Math.max((value - min) / (max - min), 0), 1);
  const offset = circumference * (1 - ratio);

  return (
    <div className="glass-panel rounded-3xl p-5">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.24em] text-slate-400">{label}</p>
          {subtitle ? <p className="mt-1 text-sm text-slate-500">{subtitle}</p> : null}
        </div>
        <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-slate-300">Live</span>
      </div>
      <div className="flex flex-col items-center justify-center gap-2">
        <svg width={size} height={size / 2 + 22} viewBox={`0 0 ${size} ${size / 2 + 22}`}>
          <path
            d={`M ${stroke / 2} ${size / 2} A ${radius} ${radius} 0 0 1 ${size - stroke / 2} ${size / 2}`}
            fill="none"
            stroke="rgba(148,163,184,0.18)"
            strokeWidth={stroke}
            strokeLinecap="round"
          />
          <path
            d={`M ${stroke / 2} ${size / 2} A ${radius} ${radius} 0 0 1 ${size - stroke / 2} ${size / 2}`}
            fill="none"
            stroke={color}
            strokeWidth={stroke}
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
            style={{ transition: 'stroke-dashoffset 0.6s ease' }}
          />
        </svg>
        <div className="-mt-14 text-center">
          <p className="text-4xl font-bold tracking-tight text-white">{value}<span className="text-lg text-slate-400"> {unit}</span></p>
          <p className="mt-2 text-sm text-slate-500">Range {min} - {max} {unit}</p>
        </div>
      </div>
    </div>
  );
}
