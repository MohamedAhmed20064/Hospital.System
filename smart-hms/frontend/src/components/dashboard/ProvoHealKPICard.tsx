/**
 * ProvoHeal-style KPI Card matching the reference dashboard design
 * Shows: icon, title, large number, mini sparkline, trend indicator
 * @provoheal-redesign - Can be removed to revert to original design
 */
import { useEffect, useMemo, useState, type ReactNode } from 'react';

interface ProvoHealKPICardProps {
  title: string;
  value: string | number;
  icon: ReactNode;
  change?: string;
  trend?: {
    direction: 'up' | 'down';
    value: number;
  };
  color?: 'blue' | 'green' | 'orange' | 'red' | 'purple';
  sparklineData?: number[];
}

const iconBgMap = {
  blue: 'bg-blue-100 text-blue-600 dark:bg-blue-900/40 dark:text-blue-400',
  green: 'bg-emerald-100 text-emerald-600 dark:bg-emerald-900/40 dark:text-emerald-400',
  orange: 'bg-amber-100 text-amber-600 dark:bg-amber-900/40 dark:text-amber-400',
  red: 'bg-red-100 text-red-600 dark:bg-red-900/40 dark:text-red-400',
  purple: 'bg-violet-100 text-violet-600 dark:bg-violet-900/40 dark:text-violet-400',
};

const sparklineColorMap = {
  blue: '#3b82f6',
  green: '#22c55e',
  orange: '#f59e0b',
  red: '#ef4444',
  purple: '#8b5cf6',
};

function generateSparkline(color: string, data?: number[]) {
  const points = data || Array.from({ length: 7 }, () => 20 + Math.random() * 30);
  const max = Math.max(...points);
  const min = Math.min(...points);
  const range = max - min || 1;
  const width = 80;
  const height = 40;

  const pathPoints = points
    .map((val, idx) => {
      const x = (idx / (points.length - 1)) * width;
      const y = height - ((val - min) / range) * (height - 4);
      return `${idx === 0 ? 'M' : 'L'}${x},${y}`;
    })
    .join(' ');

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="h-10 w-20" preserveAspectRatio="none">
      <path d={pathPoints} fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function ProvoHealKPICard({
  title,
  value,
  icon,
  change,
  trend,
  color = 'blue',
  sparklineData,
}: ProvoHealKPICardProps) {
  const targetNumber = useMemo(() => (typeof value === 'number' ? value : null), [value]);
  const [displayValue, setDisplayValue] = useState(value);

  useEffect(() => {
    if (targetNumber === null) {
      setDisplayValue(value);
      return;
    }
    const supportsReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (supportsReducedMotion) {
      setDisplayValue(targetNumber);
      return;
    }
    const duration = 600;
    const startTime = performance.now();
    let rafId = 0;
    const tick = (now: number) => {
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayValue(Math.round(targetNumber * eased));
      if (progress < 1) {
        rafId = window.requestAnimationFrame(tick);
      }
    };
    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [targetNumber, value]);

  const formattedValue = typeof displayValue === 'number' ? displayValue.toLocaleString() : displayValue;

  const accentLineMap = {
    blue: 'from-blue-400 to-blue-600',
    green: 'from-emerald-400 to-emerald-600',
    orange: 'from-amber-400 to-orange-500',
    red: 'from-red-400 to-red-600',
    purple: 'from-violet-400 to-purple-600',
  };

  return (
    <div className="group relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-[2px] hover:shadow-md dark:border-slate-700 dark:bg-slate-800">
      {/* Top accent line */}
      <div className={`absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r ${accentLineMap[color]}`} />

      {/* Three-dot menu */}
      <button aria-label={`Options for ${title}`} className="focus-ring absolute right-3 top-4 rounded-md p-0.5 text-slate-300 opacity-0 transition-all duration-200 group-hover:opacity-100 hover:text-slate-500 dark:text-slate-600 dark:hover:text-slate-400">
        <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 20 20">
          <path d="M10 6a2 2 0 110-4 2 2 0 010 4zM10 12a2 2 0 110-4 2 2 0 010 4zM10 18a2 2 0 110-4 2 2 0 010 4z" />
        </svg>
      </button>

      {/* Header: icon + title */}
      <div className="mb-3 flex items-center gap-3">
        <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${iconBgMap[color]}`}>
          {icon}
        </div>
        <h3 className="text-sm font-medium text-slate-500 dark:text-slate-400">{title}</h3>
      </div>

      {/* Value + Sparkline */}
      <div className="flex items-end justify-between">
        <div>
          <p className="text-[28px] font-extrabold leading-tight text-slate-900 dark:text-white">{formattedValue}</p>
          {trend && (
            <p className="mt-1.5 flex items-center gap-1.5">
              <span
                className={`inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-[11px] font-bold ${
                  trend.direction === 'up'
                    ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400'
                    : 'bg-red-50 text-red-600 dark:bg-red-900/30 dark:text-red-400'
                }`}
              >
                {trend.direction === 'up' ? '↗' : '↘'} {trend.value}%
              </span>
              <span className="text-[11px] text-slate-400">From last month</span>
            </p>
          )}
          {!trend && change && (
            <p className="mt-1.5 text-xs text-slate-400">{change}</p>
          )}
        </div>

        {/* Mini sparkline chart */}
        <div className="flex-shrink-0 opacity-80" aria-hidden="true">
          {generateSparkline(sparklineColorMap[color], sparklineData)}
        </div>
      </div>
    </div>
  );
}
