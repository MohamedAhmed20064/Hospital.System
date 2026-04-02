
// الكومبوننت ده بيظهر لما مفيش داتا أو الصفحة فاضية
import type { ReactNode } from 'react';

interface EmptyStateProps {
  title: string; // عنوان الرسالة
  description?: string; // وصف صغير لو حابب
  action?: ReactNode; // زرار أو أكشن لو عايز
  illustration?: ReactNode; // صورة أو رسم توضيحي
}

export default function EmptyState({ title, description, action, illustration }: EmptyStateProps) {
  // هنا لو الصفحة فاضية أو مفيش داتا
  return (
    <div className="flex min-h-44 flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-800 px-6 py-8 text-center shadow-sm">
      {/* لو فيه صورة أو رسم بيظهر، لو مفيش بيظهر SVG افتراضي */}
      <div className="mb-3">
        {illustration || (
          <svg className="h-14 w-14 text-slate-300" viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="32" cy="32" r="22" />
            <path d="M22 28h20M22 36h14" strokeLinecap="round" />
          </svg>
        )}
      </div>
      {/* العنوان */}
      <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">{title}</p>
      {/* الوصف لو موجود */}
      {description && <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{description}</p>}
      {/* زرار أو أكشن لو فيه */}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
