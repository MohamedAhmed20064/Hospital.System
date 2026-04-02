
// ده شكل وهمي بيظهر مكان الداتا لحد ما تحمل (skeleton)
import { cn } from '../../lib/cn';

interface SkeletonProps {
  className?: string; // ستايل زيادة لو عايز
}

export default function Skeleton({ className }: SkeletonProps) {
  // بيرجع ديف فيها حركة شيمر كده
  return <div className={cn('animate-shimmer rounded-md bg-slate-200/70 dark:bg-slate-700/70', className)} aria-hidden="true" />;
}

// سكليتون لجدول
export function TableSkeleton({ rows = 6 }: { rows?: number }) {
  return (
    <div className="space-y-2 p-4">
      {Array.from({ length: rows }).map((_, idx) => (
        <Skeleton key={idx} className="h-11 w-full" />
      ))}
    </div>
  );
}

// سكليتون لإحصائيات الداشبورد (ProvoHeal 3-column KPI layout)
export function DashboardStatsSkeleton() {
  const colors = ['from-blue-400 to-blue-600', 'from-violet-400 to-purple-600', 'from-amber-400 to-orange-500'];
  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {colors.map((gradient, idx) => (
        <div key={idx} className="relative overflow-hidden rounded-2xl border border-slate-200/80 dark:border-slate-700 bg-white dark:bg-slate-800 p-5 shadow-sm">
          <div className={`absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r ${gradient}`} />
          <div className="flex items-center gap-3 mb-3">
            <Skeleton className="h-10 w-10 rounded-xl" />
            <Skeleton className="h-4 w-24" />
          </div>
          <Skeleton className="h-8 w-20" />
          <Skeleton className="mt-2 h-3 w-32" />
        </div>
      ))}
    </div>
  );
}

// Skeleton for visitors chart + disease cards row
export function ChartSectionSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
      <div className="lg:col-span-3 rounded-2xl border border-slate-200/80 dark:border-slate-700 bg-white dark:bg-slate-800 p-6">
        <div className="flex items-center gap-3 mb-6">
          <Skeleton className="h-10 w-10 rounded-xl" />
          <Skeleton className="h-5 w-36" />
        </div>
        <Skeleton className="h-64 w-full rounded-lg" />
      </div>
      <div className="flex flex-col gap-5 lg:col-span-2">
        <div className="rounded-2xl border border-slate-200/80 dark:border-slate-700 bg-white dark:bg-slate-800 p-6">
          <Skeleton className="h-5 w-40 mb-4" />
          <Skeleton className="h-10 w-24" />
        </div>
        <div className="rounded-2xl bg-slate-800 dark:bg-slate-700 p-6">
          <Skeleton className="h-5 w-40 mb-4 bg-slate-600" />
          <Skeleton className="h-10 w-24 bg-slate-600" />
        </div>
      </div>
    </div>
  );
}
