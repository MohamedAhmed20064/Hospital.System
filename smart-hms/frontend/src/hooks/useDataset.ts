/**
 * useDataset — React hook that loads the healthcare CSV, applies filters,
 * and memoises key aggregations for dashboard consumption.
 * @provoheal-redesign
 */
import { useState, useEffect, useMemo, useCallback } from 'react';
import {
  PatientRecord,
  KPIStats,
  MonthlyTrend,
  ConditionStat,
  KPITrend,
  DatasetFilters,
  fetchDataset,
  applyFilters,
  computeKPI,
  computeKPITrends,
  computeMonthlyTrends,
  computeConditionDistribution,
  getRecentRecords,
  getUniqueConditions,
} from '../services/datasetService';

export interface UseDatasetReturn {
  /** All records after applying filters */
  records: PatientRecord[];
  /** KPI stats for the filtered set */
  kpiStats: KPIStats;
  /** KPI directional trends (vs previous half of dataset by date) */
  kpiTrends: { patients: KPITrend; completed: KPITrend; cancelled: KPITrend };
  /** Monthly admission trends */
  monthlyTrends: MonthlyTrend[];
  /** Condition distribution — sorted descending */
  conditions: ConditionStat[];
  /** Most recent patient records (limited) */
  recentRecords: PatientRecord[];
  /** Sparkline-friendly data: last 12 monthly totals */
  sparklines: { patients: number[]; completed: number[]; cancelled: number[] };
  /** Unique conditions available for filtering */
  availableConditions: string[];
  /** Loading state */
  loading: boolean;
  /** Error message if any */
  error: string | null;
  /** Manually set filters */
  setFilters: (f: DatasetFilters) => void;
  /** Current filters */
  filters: DatasetFilters;
}

const DEFAULT_FILTERS: DatasetFilters = {
  condition: 'All',
  status: 'All',
  dateRange: 'All Time',
};

export function useDataset(
  externalFilters?: Partial<DatasetFilters>,
): UseDatasetReturn {
  const [allRecords, setAllRecords] = useState<PatientRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filters, setFiltersState] = useState<DatasetFilters>(DEFAULT_FILTERS);

  // Merge external filters when they change
  useEffect(() => {
    if (externalFilters) {
      setFiltersState((prev) => ({ ...prev, ...externalFilters }));
    }
  }, [
    externalFilters?.condition,
    externalFilters?.status,
    externalFilters?.dateRange,
  ]);

  const setFilters = useCallback((f: DatasetFilters) => setFiltersState(f), []);

  // Load dataset once
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        setLoading(true);
        const data = await fetchDataset();
        if (!cancelled) {
          setAllRecords(data);
          setError(null);
        }
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : 'Unknown error');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  const availableConditions = useMemo(
    () => getUniqueConditions(allRecords),
    [allRecords],
  );

  // Filtered records
  const records = useMemo(
    () => applyFilters(allRecords, filters),
    [allRecords, filters],
  );

  // KPI stats
  const kpiStats = useMemo(() => computeKPI(records), [records]);

  // KPI trends — compare first half vs second half of filtered data by date
  const kpiTrends = useMemo(() => {
    if (records.length < 2) {
      return {
        patients: { direction: 'up' as const, value: 0 },
        completed: { direction: 'up' as const, value: 0 },
        cancelled: { direction: 'up' as const, value: 0 },
      };
    }
    const sorted = [...records].sort((a, b) =>
      a.dateOfAdmission.localeCompare(b.dateOfAdmission),
    );
    const mid = Math.floor(sorted.length / 2);
    const prevHalf = sorted.slice(0, mid);
    const curHalf = sorted.slice(mid);
    return computeKPITrends(computeKPI(curHalf), computeKPI(prevHalf));
  }, [records]);

  // Monthly trends
  const monthlyTrends = useMemo(() => computeMonthlyTrends(records), [records]);

  // Condition distribution
  const conditions = useMemo(
    () => computeConditionDistribution(records),
    [records],
  );

  // Recent records
  const recentRecords = useMemo(() => getRecentRecords(records, 50), [records]);

  // Sparkline data — last 12 months of monthly totals
  const sparklines = useMemo(() => {
    const last12 = monthlyTrends.slice(-12);
    return {
      patients: last12.map((m) => m.total),
      completed: last12.map((m) => m.completed),
      cancelled: last12.map((m) => m.cancelled),
    };
  }, [monthlyTrends]);

  return {
    records,
    kpiStats,
    kpiTrends,
    monthlyTrends,
    conditions,
    recentRecords,
    sparklines,
    availableConditions,
    loading,
    error,
    setFilters,
    filters,
  };
}
