/**
 * ProvoHeal-style Dashboard Filters bar
 * Provides condition, status, and date-range quick-filters (dataset-driven)
 * @provoheal-redesign
 */
import { memo, useState, useRef, useEffect } from 'react';

export interface DashboardFilterValues {
  condition: string;
  status: string;
  dateRange: string;
}

interface DashboardFiltersProps {
  onChange: (filters: DashboardFilterValues) => void;
  /** Dynamic list of conditions derived from the dataset */
  availableConditions?: string[];
}

const DEFAULT_CONDITIONS = ['All Conditions', 'Arthritis', 'Asthma', 'Cancer', 'Diabetes', 'Hypertension', 'Obesity'];
const STATUSES = ['All Status', 'Completed', 'Cancelled'];
const DATE_RANGES = ['All Time', 'Last 7 days', 'Last 30 days', 'Last 90 days', 'Last Year'];

function DashboardFilters({ onChange, availableConditions }: DashboardFiltersProps) {
  const [condition, setCondition] = useState('All Conditions');
  const [status, setStatus] = useState('All Status');
  const [dateRange, setDateRange] = useState('All Time');
  const firstRender = useRef(true);

  const conditionOptions = availableConditions
    ? ['All Conditions', ...availableConditions]
    : DEFAULT_CONDITIONS;

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    onChange({ condition, status, dateRange });
  }, [condition, status, dateRange, onChange]);

  const selectClass =
    'focus-ring h-9 appearance-none rounded-xl border border-slate-200 bg-white pl-3 pr-8 text-sm text-slate-700 transition-all duration-200 hover:border-slate-300 focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-100 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-slate-500 dark:focus:ring-blue-900 cursor-pointer';

  const hasActiveFilters =
    condition !== 'All Conditions' || status !== 'All Status' || dateRange !== 'All Time';

  const resetFilters = () => {
    setCondition('All Conditions');
    setStatus('All Status');
    setDateRange('All Time');
  };

  return (
    <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200/80 bg-white px-5 py-3.5 shadow-sm dark:border-slate-700 dark:bg-slate-800">
      {/* Icon */}
      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 dark:bg-blue-900/30">
        <svg className="h-4 w-4 text-blue-600 dark:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
        </svg>
      </div>
      <span className="text-sm font-medium text-slate-700 dark:text-slate-200">Filters</span>

      <div className="h-5 w-px bg-slate-200 dark:bg-slate-600" />

      {/* Condition */}
      <div className="relative">
        <select
          value={condition}
          onChange={(e) => setCondition(e.target.value)}
          aria-label="Filter by condition"
          className={selectClass}
        >
          {conditionOptions.map((d) => (
            <option key={d}>{d}</option>
          ))}
        </select>
        <svg className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </div>

      {/* Status */}
      <div className="relative">
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          aria-label="Filter by status"
          className={selectClass}
        >
          {STATUSES.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
        <svg className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </div>

      {/* Date Range */}
      <div className="relative">
        <select
          value={dateRange}
          onChange={(e) => setDateRange(e.target.value)}
          aria-label="Filter by date range"
          className={selectClass}
        >
          {DATE_RANGES.map((r) => (
            <option key={r}>{r}</option>
          ))}
        </select>
        <svg className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </div>

      {/* Reset */}
      {hasActiveFilters && (
        <button
          onClick={resetFilters}
          className="focus-ring ml-auto flex h-8 items-center gap-1.5 rounded-lg bg-red-50 px-3 text-xs font-medium text-red-600 transition-all duration-200 hover:bg-red-100 active:scale-[0.97] dark:bg-red-900/20 dark:text-red-400 dark:hover:bg-red-900/30"
        >
          <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
          Reset
        </button>
      )}
    </div>
  );
}

export default memo(DashboardFilters);
