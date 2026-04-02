import type { ReactNode } from 'react';
import { AlertIcon, CalendarIcon, CheckIcon, DownArrowIcon } from '../../lib/icons';

interface BadgeProps {
  text: string;
  variant: 'success' | 'warning' | 'error' | 'info' | 'neutral';
  icon?: ReactNode;
}

const variantMap = {
  success: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-400',
  warning: 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-400',
  error: 'bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-400',
  info: 'bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-400',
  neutral: 'bg-slate-100 text-slate-800 dark:bg-slate-700 dark:text-slate-300',
};

export default function Badge({ text, variant, icon }: BadgeProps) {
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium animate-fade-in-up ${variantMap[variant]}`}>
      {icon}
      {text}
    </span>
  );
}

export function getNoshowBadge(score: number | null | undefined) {
  if (score == null) return <Badge text="N/A" variant="neutral" icon={<CalendarIcon className="h-3 w-3" />} />;
  if (score < 0.2) return <Badge text={`Low (${(score * 100).toFixed(0)}%)`} variant="success" icon={<CheckIcon className="h-3 w-3" />} />;
  if (score < 0.5) return <Badge text={`Medium (${(score * 100).toFixed(0)}%)`} variant="warning" icon={<DownArrowIcon className="h-3 w-3" />} />;
  return <Badge text={`High (${(score * 100).toFixed(0)}%)`} variant="error" icon={<AlertIcon className="h-3 w-3" />} />;
}

export function getStatusBadge(status: string) {
  const map: Record<string, { variant: BadgeProps['variant']; icon: ReactNode }> = {
    SCHEDULED: { variant: 'info', icon: <CalendarIcon className="h-3 w-3" /> },
    COMPLETED: { variant: 'success', icon: <CheckIcon className="h-3 w-3" /> },
    CANCELLED: { variant: 'neutral', icon: <DownArrowIcon className="h-3 w-3" /> },
    NO_SHOW: { variant: 'error', icon: <AlertIcon className="h-3 w-3" /> },
  };
  const resolved = map[status] || { variant: 'neutral' as const, icon: <CalendarIcon className="h-3 w-3" /> };
  return <Badge text={status} variant={resolved.variant} icon={resolved.icon} />;
}
