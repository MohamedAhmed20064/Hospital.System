import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { memo } from 'react';

interface RiskChartProps {
    data: {
        low: number;
        medium: number;
        high: number;
    };
}

function RiskDistributionChart({ data }: RiskChartProps) {
    const chartData = [
        { name: 'Low Risk', value: data.low * 100, color: '#22c55e' },
        { name: 'Medium Risk', value: data.medium * 100, color: '#eab308' },
        { name: 'High Risk', value: data.high * 100, color: '#ef4444' },
    ].filter((item) => item.value > 0);

    if (chartData.length === 0) {
        return (
            <div className="flex h-64 items-center justify-center rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-5 shadow-lg">
                <p className="text-sm text-slate-500">No predictions yet</p>
            </div>
        );
    }

    return (
        <div className="animate-chart-entry rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-5 shadow-lg shadow-slate-200/50 dark:shadow-slate-900/50 transition-colors duration-300">
            <h3 className="mb-4 text-lg font-medium text-slate-900 dark:text-white">Risk Distribution</h3>
            <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                    <PieChart margin={{ top: 5, right: 5, bottom: 5, left: 5 }}>
                        <Pie
                            data={chartData}
                            cx="50%"
                            cy="50%"
                            innerRadius={60}
                            outerRadius={90}
                            paddingAngle={2}
                            dataKey="value"
                        >
                            {chartData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={entry.color} />
                            ))}
                        </Pie>
                        <Tooltip
                            formatter={(value: number) => [`${value.toFixed(1)}%`, 'Proportion']}
                            contentStyle={{
                                borderRadius: '12px',
                                border: '1px solid #dbeafe',
                                fontSize: '12px',
                                boxShadow: '0 10px 25px rgba(2, 132, 199, 0.10)',
                            }}
                        />
                        <Legend verticalAlign="bottom" height={36} iconType="circle" />
                    </PieChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
}

export default memo(RiskDistributionChart);
