
// مجموعة كومبوننتس للجدول (table) عشان تعرض داتا بشكل منظم
import type { ReactNode, TdHTMLAttributes } from 'react';
import { cn } from '../../lib/cn';

interface TableProps {
  children: ReactNode; // كل اللي جوا الجدول
  className?: string; // ستايل زيادة
  compactOnMobile?: boolean; // الجدول يبقى صغير على الموبايل
  mobileCards?: boolean; // الجدول يبقى كروت على الموبايل
}

// الجدول نفسه
export function Table({ children, className, compactOnMobile = true, mobileCards = true }: TableProps) {
  return (
    <div className={cn('overflow-x-auto', compactOnMobile ? '-mx-2 px-2 sm:mx-0 sm:px-0' : '', className)}>
      <table className={cn('w-full text-left text-sm', mobileCards ? 'table-mobile-cards' : 'min-w-[720px]')}>
        {children}
      </table>
    </div>
  );
}

// الهيدر بتاع الجدول
export function TableHead({ children }: { children: ReactNode }) {
  return <thead className="bg-slate-50 dark:bg-slate-800 text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">{children}</thead>;
}

// خلية هيدر في الجدول
export function TableHeaderCell({ children, align = 'left' }: { children: ReactNode; align?: 'left' | 'right' }) {
  return (
    <th className={cn('sticky top-0 z-[1] bg-slate-50/95 dark:bg-slate-800/95 px-4 py-3 font-semibold backdrop-blur', align === 'right' ? 'text-right' : 'text-left')}>
      {children}
    </th>
  );
}

// جسم الجدول
export function TableBody({ children }: { children: ReactNode }) {
  return <tbody className="divide-y divide-slate-100 dark:divide-slate-700">{children}</tbody>;
}

// صف في الجدول
export function TableRow({ children, className }: { children: ReactNode; className?: string }) {
  return <tr className={cn('transition-colors odd:bg-slate-50/30 dark:odd:bg-slate-800/30 hover:bg-blue-50/50 dark:hover:bg-slate-700/50', className)}>{children}</tr>;
}

interface TableCellProps extends TdHTMLAttributes<HTMLTableCellElement> {
  children: ReactNode;
  align?: 'left' | 'right';
  label?: string;
}

export function TableCell({ children, align = 'left', label, className, ...rest }: TableCellProps) {
  return (
    <td
      data-label={label}
      className={cn(
        'px-4 py-3',
        align === 'right' ? 'text-right' : 'text-left',
        label ? 'table-cell-with-label' : '',
        className
      )}
      {...rest}
    >
      {children}
    </td>
  );
}

export function TableLoadingRow({ colSpan, label = 'Loading data...' }: { colSpan: number; label?: string }) {
  return (
    <TableRow>
      <TableCell colSpan={colSpan} className="py-8 text-center text-sm text-slate-500">
        {label}
      </TableCell>
    </TableRow>
  );
}

export function TableEmptyRow({ colSpan, title, description }: { colSpan: number; title: string; description?: string }) {
  return (
    <TableRow>
      <TableCell colSpan={colSpan} className="py-8 text-center">
        <div className="mx-auto mb-2 h-10 w-10 text-slate-300">
          <svg viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth="1.8">
            <rect x="6" y="8" width="28" height="24" rx="6" />
            <path d="M12 16h16M12 22h10" strokeLinecap="round" />
          </svg>
        </div>
        <p className="text-sm font-medium text-slate-700 dark:text-slate-200">{title}</p>
        {description && <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{description}</p>}
      </TableCell>
    </TableRow>
  );
}
