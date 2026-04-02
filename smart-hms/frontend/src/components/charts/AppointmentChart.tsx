import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { memo } from 'react';

interface AppointmentChartProps {
  data: Array<{
    date: string;
    total: number;
    completed: number;
    cancelled: number;
    noshow: number;
  }>;
}

function AppointmentChart({ data }: AppointmentChartProps) {
  return (
    <div className="animate-chart-entry rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-5 shadow-lg shadow-slate-200/50 dark:shadow-slate-900/50 transition-colors duration-300">
      <h3 className="mb-4 text-lg font-medium text-slate-900 dark:text-white">Appointments Overview</h3>
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 5, right: 5, left: 0, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
            <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
            <Tooltip
              cursor={{ fill: '#eff6ff' }}
              contentStyle={{
                borderRadius: '12px',
                border: '1px solid #dbeafe',
                fontSize: '12px',
                boxShadow: '0 10px 25px rgba(2, 132, 199, 0.10)',
              }}
            />
            <Legend wrapperStyle={{ fontSize: '12px', paddingTop: 8, textAlign: 'left' }} align="left" />
            <Bar dataKey="completed" fill="#22c55e" name="Completed" radius={[6, 6, 0, 0]} />
            <Bar dataKey="cancelled" fill="#94a3b8" name="Cancelled" radius={[6, 6, 0, 0]} />
            <Bar dataKey="noshow" fill="#ef4444" name="No-Show" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export default memo(AppointmentChart);
