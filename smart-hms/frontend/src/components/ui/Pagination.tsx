/**
 * ProvoHeal-style Pagination component
 * @provoheal-redesign
 */
import { memo, useMemo } from 'react';

interface PaginationProps {
  page: number;
  totalPages: number;
  total?: number;
  onPageChange: (page: number) => void;
  label?: string;
}

function Pagination({ page, totalPages, total, onPageChange, label = 'total' }: PaginationProps) {
  const pages = useMemo(() => {
    const result: (number | 'ellipsis')[] = [];
    if (totalPages <= 7) {
      for (let i = 1; i <= totalPages; i++) result.push(i);
      return result;
    }
    result.push(1);
    if (page > 3) result.push('ellipsis');
    const start = Math.max(2, page - 1);
    const end = Math.min(totalPages - 1, page + 1);
    for (let i = start; i <= end; i++) result.push(i);
    if (page < totalPages - 2) result.push('ellipsis');
    result.push(totalPages);
    return result;
  }, [page, totalPages]);

  if (totalPages <= 1) return null;

  return (
    <nav aria-label="Table pagination" className="flex items-center justify-between border-t border-slate-100 px-6 py-3 dark:border-slate-700">
      <p className="text-xs text-slate-500 dark:text-slate-400">
        {typeof total === 'number' ? (
          <>
            <span className="font-medium text-slate-700 dark:text-slate-200">{total}</span> {label}
          </>
        ) : (
          <>
            Page <span className="font-medium text-slate-700 dark:text-slate-200">{page}</span> of{' '}
            <span className="font-medium text-slate-700 dark:text-slate-200">{totalPages}</span>
          </>
        )}
      </p>
      <div className="flex items-center gap-1">
        <button
          onClick={() => onPageChange(page - 1)}
          disabled={page === 1}
          aria-label="Previous page"
          className="focus-ring flex h-8 items-center justify-center rounded-lg px-2.5 text-xs font-medium text-slate-600 transition-all duration-200 hover:bg-slate-100 disabled:pointer-events-none disabled:opacity-40 dark:text-slate-300 dark:hover:bg-slate-700"
        >
          <svg className="mr-1 h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Prev
        </button>

        {pages.map((p, i) =>
          p === 'ellipsis' ? (
            <span key={`e-${i}`} className="flex h-8 w-8 items-center justify-center text-xs text-slate-400">…</span>
          ) : (
            <button
              key={p}
              onClick={() => onPageChange(p)}
              aria-current={page === p ? 'page' : undefined}
              className={`focus-ring flex h-8 w-8 items-center justify-center rounded-lg text-xs font-medium transition-all duration-200 ${
                page === p
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-700'
              }`}
            >
              {p}
            </button>
          ),
        )}

        <button
          onClick={() => onPageChange(page + 1)}
          disabled={page === totalPages}
          aria-label="Next page"
          className="focus-ring flex h-8 items-center justify-center rounded-lg px-2.5 text-xs font-medium text-slate-600 transition-all duration-200 hover:bg-slate-100 disabled:pointer-events-none disabled:opacity-40 dark:text-slate-300 dark:hover:bg-slate-700"
        >
          Next
          <svg className="ml-1 h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>
    </nav>
  );
}

export default memo(Pagination);
