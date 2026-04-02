
// ده عنوان سيكشن في الصفحة، ممكن تحط تحته وصف أو زرار يمين
import type { ReactNode } from 'react';
import { cn } from '../../lib/cn';

interface SectionTitleProps {
  title: string; // العنوان الرئيسي
  subtitle?: string; // وصف صغير تحت العنوان
  right?: ReactNode; // زرار أو أكشن على اليمين
  className?: string; // ستايل زيادة لو عايز
}

export default function SectionTitle({ title, subtitle, right, className }: SectionTitleProps) {
  // هنا شكل العنوان والوصف والأكشن
  return (
    <div className={cn('flex flex-wrap items-end justify-between gap-3 border-b border-slate-200 dark:border-slate-700 pb-3', className)}>
      <div>
        <h2 className="text-lg font-medium text-slate-900 dark:text-white">{title}</h2>
        {subtitle && <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">{subtitle}</p>}
      </div>
      {right}
    </div>
  );
}
