
// الكومبوننت ده كارت بيتعرض فيه عنوان ووصف وأكشنز ولو عايز تحط جواه أي محتوى
import type { ReactNode } from 'react';
import { cn } from '../../lib/cn';

interface CardProps {
  title?: string; // العنوان اللي فوق الكارت
  subtitle?: string; // وصف صغير تحت العنوان
  actions?: ReactNode; // زرار أو أكشنز جنب العنوان
  children: ReactNode; // أي حاجة هتحطها جوا الكارت
  className?: string; // لو عايز تزود ستايل
  contentClassName?: string; // ستايل للمحتوى بس
}

export default function Card({ title, subtitle, actions, children, className, contentClassName }: CardProps) {
  // هنا الكارت نفسه
  return (
    <section className={cn('rounded-2xl border border-slate-200/90 dark:border-slate-700 bg-white dark:bg-slate-800 shadow-lg shadow-slate-200/60 dark:shadow-slate-900/40 transition-colors duration-300', className)}>
      {/* لو فيه عنوان أو وصف أو أكشنز هيظهروا فوق */}
      {(title || subtitle || actions) && (
        <header className="flex items-start justify-between gap-3 border-b border-slate-100 dark:border-slate-700 px-6 py-4">
          <div>
            {title && <h3 className="text-lg font-medium text-slate-900 dark:text-white">{title}</h3>}
            {subtitle && <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">{subtitle}</p>}
          </div>
          {actions}
        </header>
      )}
      {/* هنا بتحط أي محتوى انت عايزه جوا الكارت */}
      <div className={cn('p-6', contentClassName)}>{children}</div>
    </section>
  );
}
