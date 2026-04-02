/**
 * ProvoHeal-style Visitors Statistics Chart
 * Matches the reference design with dual line chart (Total Visitors & Total Patients)
 * @provoheal-redesign - Can be removed to revert to original design
 */
import { memo, useCallback, useMemo, useRef, useState, useEffect } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Area,
  AreaChart,
} from 'recharts';
import { PatientsIcon } from '../../lib/icons';

interface VisitorData {
  date: string;
  total: number;
  completed: number;
  cancelled: number;
  noshow: number;
}

interface VisitorsStatisticsChartProps {
  data: VisitorData[];
  totalVisitors?: number;
  totalPatients?: number;
  visitorsChange?: number;
  patientsChange?: number;
}

const TIME_RANGES = ['Last 7 days', 'Last 30 days', 'Last 90 days', 'Last Year'] as const;
type TimeRange = (typeof TIME_RANGES)[number];

function getRangeDays(range: TimeRange): number {
  switch (range) {
    case 'Last 7 days': return 7;
    case 'Last 30 days': return 30;
    case 'Last 90 days': return 90;
    case 'Last Year': return 365;
  }
}

// Transform data for display — use actual values (dataset-driven)
function transformData(data: VisitorData[]) {
  return data.map((item) => {
    // Support both YYYY-MM (monthly) and full date formats
    const label = item.date.length === 7
      ? new Date(item.date + '-01').toLocaleDateString('en-US', { month: 'short' })
      : String(new Date(item.date).getDate());
    return {
      name: label,
      visitors: item.total,
      patients: item.completed,
    };
  });
}

function VisitorsStatisticsChart({
  data,
  totalVisitors = 42345,
  totalPatients = 2345,
  visitorsChange = 47,
  patientsChange = -10,
}: VisitorsStatisticsChartProps) {
  const [period, setPeriod] = useState<TimeRange>('Last 30 days');
  const [showRangeMenu, setShowRangeMenu] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // Close dropdown on outside click / Escape
  useEffect(() => {
    if (!showRangeMenu) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setShowRangeMenu(false); };
    const onClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setShowRangeMenu(false);
    };
    document.addEventListener('keydown', onKey);
    const t = setTimeout(() => document.addEventListener('mousedown', onClick), 0);
    return () => { clearTimeout(t); document.removeEventListener('keydown', onKey); document.removeEventListener('mousedown', onClick); };
  }, [showRangeMenu]);

  // Filter data by selected range (relative to latest date in data)
  const filteredData = useMemo(() => {
    const days = getRangeDays(period);
    // Use latest date from data as reference instead of "now"
    const latestDate = data.reduce((max, d) => d.date > max ? d.date : max, data[0]?.date ?? '');
    const anchor = latestDate ? new Date(latestDate.length === 7 ? latestDate + '-28' : latestDate) : new Date();
    const cutoff = new Date(anchor);
    cutoff.setDate(cutoff.getDate() - days);
    const rangeData = data.filter((d) => {
      const dt = new Date(d.date.length === 7 ? d.date + '-01' : d.date);
      return dt >= cutoff;
    });
    // Fall back to all data if filter yields nothing
    return rangeData.length > 0 ? rangeData : data;
  }, [data, period]);

  const chartData = useMemo(() => transformData(filteredData), [filteredData]);

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-lg dark:border-slate-600 dark:bg-slate-800">
          <div className="flex items-center gap-3 text-sm">
            <div className="flex items-center gap-1.5">
              <div className="h-2.5 w-2.5 rounded-full bg-blue-500" />
              <span className="text-slate-500 dark:text-slate-400">Total Visitors</span>
              <span className="font-semibold text-slate-900 dark:text-white">
                {payload[0]?.value?.toLocaleString()}
              </span>
            </div>
          </div>
          {payload[1] && (
            <div className="mt-1 flex items-center gap-1.5 text-sm">
              <div className="h-2.5 w-2.5 rounded-full bg-blue-200" />
              <span className="text-slate-500 dark:text-slate-400">Total Patients</span>
              <span className="font-semibold text-slate-900 dark:text-white">
                {payload[1]?.value?.toLocaleString()}
              </span>
            </div>
          )}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm dark:border-slate-700 dark:bg-slate-800">
      {/* Header */}
      <div className="relative mb-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-100 dark:bg-blue-900/40">
            <PatientsIcon className="h-5 w-5 text-blue-600 dark:text-blue-400" />
          </div>
          <h3 className="text-lg font-semibold text-slate-900 dark:text-white">Visitors Statistics</h3>
        </div>
        <button aria-label="Change time period" onClick={() => setShowRangeMenu((v) => !v)} className="focus-ring rounded-lg border border-slate-200 px-3 py-1.5 text-sm text-slate-600 transition-all duration-200 hover:bg-slate-50 hover:border-slate-300 active:scale-[0.98] dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-700">
          {period} <span className="ml-1">▾</span>
        </button>
        {showRangeMenu && (
          <div ref={menuRef} className="animate-dropdown-enter absolute right-0 top-full z-20 mt-1 w-40 rounded-xl border border-slate-200 bg-white py-1 shadow-lg dark:border-slate-600 dark:bg-slate-800" role="menu">
            {TIME_RANGES.map((r) => (
              <button
                key={r}
                role="menuitem"
                onClick={() => { setPeriod(r); setShowRangeMenu(false); }}
                className={`flex w-full items-center px-3 py-2 text-left text-sm transition-colors ${
                  period === r
                    ? 'bg-blue-50 font-medium text-blue-600 dark:bg-blue-900/30 dark:text-blue-400'
                    : 'text-slate-600 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-700'
                }`}
              >
                {r}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Stats Row */}
      <div className="mb-6 flex gap-10">
        <div>
          <div className="mb-1 flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-blue-500" />
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Total Visitors</p>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-2xl font-bold text-slate-900 dark:text-white">
              {totalVisitors.toLocaleString()}
            </span>
            <span
              className={`inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-[11px] font-bold ${
                visitorsChange >= 0
                  ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400'
                  : 'bg-red-50 text-red-600 dark:bg-red-900/30 dark:text-red-400'
              }`}
            >
              {visitorsChange >= 0 ? '↗' : '↘'} {Math.abs(visitorsChange)}%
            </span>
            <span className="text-[11px] text-slate-400">From last month</span>
          </div>
        </div>
        <div>
          <div className="mb-1 flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-blue-200" />
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Total Patients</p>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-2xl font-bold text-slate-900 dark:text-white">
              {totalPatients.toLocaleString()}
            </span>
            <span
              className={`inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-[11px] font-bold ${
                patientsChange >= 0
                  ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400'
                  : 'bg-red-50 text-red-600 dark:bg-red-900/30 dark:text-red-400'
              }`}
            >
              {patientsChange >= 0 ? '↗' : '↘'} {Math.abs(patientsChange)}%
            </span>
            <span className="text-[11px] text-slate-400">From last month</span>
          </div>
        </div>
      </div>

      {/* Chart */}
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData} margin={{ top: 5, right: 5, left: 0, bottom: 5 }}>
            <defs>
              <linearGradient id="visitorsGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#3b82f6" stopOpacity={0.2} />
                <stop offset="70%" stopColor="#3b82f6" stopOpacity={0.05} />
                <stop offset="100%" stopColor="#3b82f6" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
            <XAxis
              dataKey="name"
              tick={{ fontSize: 11, fill: '#94a3b8' }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              tick={{ fontSize: 11, fill: '#94a3b8' }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(v) => (v >= 1000 ? `${v / 1000}K` : v)}
            />
            <Tooltip content={<CustomTooltip />} />
            <Area
              type="monotone"
              dataKey="visitors"
              stroke="#3b82f6"
              strokeWidth={2}
              fill="url(#visitorsGradient)"
              dot={false}
              activeDot={{ r: 5, strokeWidth: 2 }}
            />
            <Line
              type="monotone"
              dataKey="patients"
              stroke="#93c5fd"
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 4, strokeWidth: 2 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export default memo(VisitorsStatisticsChart);
