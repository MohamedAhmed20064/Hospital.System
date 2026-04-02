
// الكارت ده مخصوص لعرض أرقام أو إحصائيات (KPI) زي عدد المستخدمين أو الأرباح
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { DownArrowIcon, UpArrowIcon } from '../../lib/icons';
import Card from './Card';

interface KPICardProps {
  title: string; // عنوان الإحصائية
  value: string | number; // الرقم أو القيمة
  icon: ReactNode; // أيكون أو صورة صغيرة
  change?: string; // نسبة التغير
  trend?: {
    direction: 'up' | 'down'; // اتجاه التغير
    value: number; // قيمة التغير
  };
  color?: 'blue' | 'green' | 'orange' | 'red' | 'purple'; // لون الكارت
}

// ألوان الكارت حسب النوع
const colorMap = {
  blue: 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-400',
  green: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-400',
  orange: 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-400',
  red: 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-400',
  purple: 'bg-violet-100 text-violet-700 dark:bg-violet-900/40 dark:text-violet-400',
};

export default function KPICard({ title, value, icon, change, trend, color = 'blue' }: KPICardProps) {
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

  return (
    <Card className="relative overflow-hidden transition-all duration-300 hover:-translate-y-[2px] hover:shadow-xl" contentClassName="p-5">
      <div
        className={`absolute left-0 top-0 h-1 w-full ${
          color === 'orange'
            ? 'bg-gradient-to-r from-amber-400 via-amber-300 to-transparent'
            : color === 'green'
              ? 'bg-gradient-to-r from-emerald-500 via-emerald-300 to-transparent'
              : color === 'purple'
                ? 'bg-gradient-to-r from-violet-500 via-violet-300 to-transparent'
                : 'bg-gradient-to-r from-blue-500 via-blue-300 to-transparent'
        }`}
      />
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{title}</p>
          <p className="mt-1 text-2xl font-semibold text-slate-900 dark:text-white">{displayValue}</p>
          {trend ? (
            <p className={`mt-1 inline-flex items-center gap-1 text-xs font-semibold ${trend.direction === 'up' ? 'text-emerald-700' : 'text-red-700'}`}>
              {trend.direction === 'up' ? <UpArrowIcon className="h-3 w-3" /> : <DownArrowIcon className="h-3 w-3" />}
              {trend.value}% {trend.direction === 'up' ? 'increase' : 'decrease'}
            </p>
          ) : (
            change && <p className="mt-1 text-xs text-slate-500">{change}</p>
          )}
        </div>
        <div className={`flex h-11 w-11 items-center justify-center rounded-2xl text-lg ring-1 ring-black/5 ${colorMap[color]}`}>{icon}</div>
      </div>
    </Card>
  );
}
