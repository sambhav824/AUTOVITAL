import GlassCard from './GlassCard';
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  Area,
  AreaChart,
  Bar,
  BarChart,
} from 'recharts';

const chartConfig = {
  line: LineChart,
  area: AreaChart,
  bar: BarChart,
};

const seriesConfig = {
  line: Line,
  area: Area,
  bar: Bar,
};

export default function LineChartCard({ title, subtitle, data, dataKey, color = '#22d3ee', type = 'line', secondaryKey }) {
  const Chart = chartConfig[type] || LineChart;
  const Series = seriesConfig[type] || Line;

  return (
    <GlassCard title={title} subtitle={subtitle} className="h-[340px]">
      <ResponsiveContainer width="100%" height="100%">
        <Chart data={data} margin={{ top: 10, right: 8, left: -22, bottom: 0 }}>
          <CartesianGrid stroke="rgba(148,163,184,0.08)" vertical={false} />
          <XAxis dataKey="name" tick={{ fill: 'rgba(203,213,225,0.7)', fontSize: 12 }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fill: 'rgba(203,213,225,0.7)', fontSize: 12 }} axisLine={false} tickLine={false} />
          <Tooltip content={({ active, payload, label }) => active && payload?.length ? (
            <div className="chart-tooltip">
              <p className="mb-2 text-slate-400">{label}</p>
              {payload.map((entry) => (
                <p key={entry.dataKey} style={{ color: entry.color }}>
                  {entry.name}: {entry.value}
                </p>
              ))}
            </div>
          ) : null} />
          <Legend wrapperStyle={{ color: 'rgba(226,232,240,0.7)', fontSize: '12px' }} />
          <Series
            type="monotone"
            dataKey={dataKey}
            name={title}
            stroke={color}
            strokeWidth={type === 'bar' ? undefined : 3}
            fill={color}
            fillOpacity={type === 'area' ? 0.18 : 0.88}
            radius={type === 'bar' ? [12, 12, 4, 4] : undefined}
            dot={type === 'line' ? { r: 3, strokeWidth: 0, fill: color } : false}
          />
          {secondaryKey ? (
            <Line type="monotone" dataKey={secondaryKey} name={secondaryKey} stroke="#60a5fa" strokeWidth={2} dot={false} />
          ) : null}
        </Chart>
      </ResponsiveContainer>
    </GlassCard>
  );
}
