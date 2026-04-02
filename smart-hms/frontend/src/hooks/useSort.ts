/**
 * useSort — reusable sorting hook for table columns
 * @provoheal-redesign
 */
import { useCallback, useMemo, useState } from 'react';

export type SortDirection = 'asc' | 'desc' | null;

export interface SortState {
  key: string;
  direction: SortDirection;
}

export interface UseSortReturn<T> {
  sortedData: T[];
  sortState: SortState;
  toggleSort: (key: string) => void;
  /** CSS class helper for sort indicator */
  getSortIndicator: (key: string) => string;
}

export function useSort<T extends Record<string, unknown>>(
  data: T[],
  defaultKey?: string,
  defaultDirection: SortDirection = null,
): UseSortReturn<T> {
  const [sortState, setSortState] = useState<SortState>({
    key: defaultKey ?? '',
    direction: defaultDirection,
  });

  const toggleSort = useCallback((key: string) => {
    setSortState((prev) => {
      if (prev.key !== key) return { key, direction: 'asc' };
      if (prev.direction === 'asc') return { key, direction: 'desc' };
      if (prev.direction === 'desc') return { key: '', direction: null };
      return { key, direction: 'asc' };
    });
  }, []);

  const sortedData = useMemo(() => {
    if (!sortState.key || !sortState.direction) return data;

    return [...data].sort((a, b) => {
      const aVal = resolveNestedKey(a, sortState.key);
      const bVal = resolveNestedKey(b, sortState.key);

      // Handle null/undefined
      if (aVal == null && bVal == null) return 0;
      if (aVal == null) return 1;
      if (bVal == null) return -1;

      let comparison = 0;
      if (typeof aVal === 'number' && typeof bVal === 'number') {
        comparison = aVal - bVal;
      } else if (aVal instanceof Date && bVal instanceof Date) {
        comparison = aVal.getTime() - bVal.getTime();
      } else {
        comparison = String(aVal).localeCompare(String(bVal), undefined, { sensitivity: 'base' });
      }

      return sortState.direction === 'desc' ? -comparison : comparison;
    });
  }, [data, sortState]);

  const getSortIndicator = useCallback(
    (key: string): string => {
      if (sortState.key !== key || !sortState.direction) return '↕';
      return sortState.direction === 'asc' ? '↑' : '↓';
    },
    [sortState],
  );

  return { sortedData, sortState, toggleSort, getSortIndicator };
}

/** Resolve dotted key paths like "patient.name" */
function resolveNestedKey(obj: Record<string, unknown>, key: string): unknown {
  return key.split('.').reduce<unknown>((o, k) => {
    if (o && typeof o === 'object') return (o as Record<string, unknown>)[k];
    return undefined;
  }, obj);
}
