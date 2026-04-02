/**
 * ProvoHeal-style Disease Statistics Card
 * Shows disease-specific patient counts with mini visualizations
 * @provoheal-redesign - Can be removed to revert to original design
 */
import { memo, type ReactNode } from 'react';

interface DiseaseCardProps {
  title: string;
  count: number;
  change: number; // percentage change, positive = up, negative = down
  description?: string;
  variant?: 'light' | 'dark';
  icon?: ReactNode;
  visualization?: 'dots' | 'bars';
}

function DiseaseCard({
  title,
  count,
  change,
  description = 'Patients has been admitted',
  variant = 'light',
  icon,
  visualization = 'dots',
}: DiseaseCardProps) {
  const isPositive = change >= 0;

  if (variant === 'dark') {
    return (
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-slate-800 via-slate-800 to-slate-900 p-6 shadow-lg dark:from-slate-700 dark:to-slate-800">
        {/* Three-dot menu */}
        <button aria-label={`Options for ${title}`} className="focus-ring absolute right-4 top-4 rounded-md p-0.5 text-slate-400 transition-all duration-200 hover:text-white">
          <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 20 20">
            <path d="M10 6a2 2 0 110-4 2 2 0 010 4zM10 12a2 2 0 110-4 2 2 0 010 4zM10 18a2 2 0 110-4 2 2 0 010 4z" />
          </svg>
        </button>

        {/* Header */}
        <div className="mb-4 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-500/20">
            {icon || (
              <svg className="h-5 w-5 text-red-400" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z" clipRule="evenodd" />
              </svg>
            )}
          </div>
          <h3 className="text-base font-semibold text-white">{title}</h3>
        </div>

        {/* Stats */}
        <div className="mb-4 flex items-center gap-3">
          <span
            className={`inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-[11px] font-bold ${
              isPositive ? 'bg-red-500/20 text-red-400' : 'bg-red-500/20 text-red-400'
            }`}
          >
            {isPositive ? '↘' : '↗'} {Math.abs(change)}%
          </span>
          <span className="text-3xl font-extrabold text-white">{count.toLocaleString()}</span>
        </div>
        <p className="text-sm text-slate-400">{description}</p>

        {/* Bar visualization with highlighted selected bar */}
        <div className="mt-4 flex items-end gap-[3px]">
          {Array.from({ length: 24 }, (_, i) => {
            const heights = [12, 18, 10, 24, 16, 28, 14, 20, 32, 22, 15, 26, 13, 30, 19, 11, 25, 17, 36, 21, 14, 23, 16, 20];
            const height = heights[i];
            const isHighlighted = i === 18;
            return (
              <div key={i} className="relative flex-1">
                {isHighlighted && (
                  <div className="absolute -top-6 left-1/2 -translate-x-1/2 whitespace-nowrap rounded bg-orange-500 px-1.5 py-0.5 text-[9px] font-bold text-white shadow">
                    {height}K
                    <div className="absolute left-1/2 top-full -translate-x-1/2 border-4 border-transparent border-t-orange-500" />
                  </div>
                )}
                <div
                  className={`w-full rounded-t-sm transition-all duration-300 hover:opacity-90 ${isHighlighted ? 'bg-orange-500' : 'bg-slate-600/80'}`}
                  style={{ height: `${height}px` }}
                />
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // Light variant (Blood Cancer style)
  return (
    <div className="relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm dark:border-slate-700 dark:bg-slate-800">
      {/* Three-dot menu */}
      <button aria-label={`Options for ${title}`} className="focus-ring absolute right-4 top-4 rounded-md p-0.5 text-slate-400 transition-all duration-200 hover:text-slate-600 dark:hover:text-slate-300">
        <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 20 20">
          <path d="M10 6a2 2 0 110-4 2 2 0 010 4zM10 12a2 2 0 110-4 2 2 0 010 4zM10 18a2 2 0 110-4 2 2 0 010 4z" />
        </svg>
      </button>

      {/* Header */}
      <div className="mb-4 flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-100 dark:bg-red-900/40">
          {icon || (
            <svg className="h-5 w-5 text-red-600 dark:text-red-400" fill="currentColor" viewBox="0 0 20 20">
              <path d="M10 2a3 3 0 00-3 3c0 1.5 1 2.5 2 3.5.5.5 1 1 1 1.5s-.5 1-1 1.5c-1 1-2 2-2 3.5a3 3 0 106 0c0-1.5-1-2.5-2-3.5-.5-.5-1-1-1-1.5s.5-1 1-1.5c1-1 2-2 2-3.5a3 3 0 00-3-3z" />
            </svg>
          )}
        </div>
        <h3 className="text-base font-semibold text-slate-900 dark:text-white">{title}</h3>
      </div>

      {/* Stats Row */}
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-3xl font-extrabold text-slate-900 dark:text-white">
              {count.toLocaleString()}
            </span>
            <span
              className={`inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-[11px] font-bold ${
                isPositive
                  ? 'bg-emerald-100 text-emerald-600 dark:bg-emerald-900/40 dark:text-emerald-400'
                  : 'bg-red-100 text-red-600 dark:bg-red-900/40 dark:text-red-400'
              }`}
            >
              {isPositive ? '↗' : '↘'} {Math.abs(change)}%
            </span>
          </div>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{description}</p>
        </div>

        {/* Pipette-style visualization (Blood Cancer style) */}
        <div className="flex items-end gap-1.5">
          {[28, 38, 22, 42, 18].map((h, i) => (
            <div key={i} className="flex flex-col items-center gap-[3px]">
              <div className="w-1 rounded-full bg-red-300 dark:bg-red-600/50" style={{ height: `${h}px` }} />
              <div className="h-2.5 w-2.5 rounded-full bg-red-500 dark:bg-red-400" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default memo(DiseaseCard);
