import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { memo } from 'react';

interface PeakChartProps {
  data: Array<{
    hour: number;
    expected_load: number;
  }>;
}

function PeakChart({ data }: PeakChartProps) {
  const formatted = data
    .filter((d) => d.hour >= 7 && d.hour <= 19)
    .sort((a, b) => a.hour - b.hour)
    .map((d) => ({ ...d, label: `${String(d.hour).padStart(2, '0')}:00` }));

  return (
    <div className="animate-chart-entry rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-5 shadow-lg shadow-slate-200/50 dark:shadow-slate-900/50 transition-colors duration-300">
      <h3 className="mb-4 text-lg font-medium text-slate-900 dark:text-white">Predicted Peak Hours</h3>
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={formatted} margin={{ top: 5, right: 5, left: 0, bottom: 5 }}>
            <defs>
              <linearGradient id="peakGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#2563eb" stopOpacity={0.95} />
                <stop offset="100%" stopColor="#60a5fa" stopOpacity={0.85} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
            <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
            <Tooltip
              cursor={{ fill: '#eff6ff' }}
              contentStyle={{
                borderRadius: '12px',
                border: '1px solid #dbeafe',
                fontSize: '12px',
                boxShadow: '0 10px 25px rgba(2, 132, 199, 0.10)',
              }}
              formatter={(value: number) => [`${value} patients`, 'Expected Load']}
            />
            <Bar dataKey="expected_load" fill="url(#peakGradient)" name="Expected Load" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export default memo(PeakChart);
