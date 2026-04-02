
// ده كومبوننت لإنبوت فيه لابل وأيكون وسوفيكس ولو فيه خطأ أو هيلبر تكست
import type { InputHTMLAttributes, ReactNode } from 'react';
import { cn } from '../../lib/cn';

interface InputFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string; // اسم الحقل اللي فوق
  helperText?: string; // نص مساعد تحت الإنبت
  error?: string; // رسالة خطأ لو فيه مشكلة
  icon?: ReactNode; // أيكون جوه الإنبت
  suffix?: ReactNode; // حاجة في آخر الإنبت
}

export default function InputField({
  id,
  label,
  helperText,
  error,
  icon,
  suffix,
  className,
  ...rest
}: InputFieldProps) {
  // بنعمل ID للإنبت لو مش متبعتش
  const fieldId = id ?? `field-${label?.toLowerCase().replace(/\s+/g, '-') ?? 'input'}`;

  return (
    <div className="space-y-1.5">
      {/* اللابل فوق الإنبت لو موجود */}
      {label && (
        <label htmlFor={fieldId} className="block text-sm font-medium text-slate-700 dark:text-slate-300">
          {label}
        </label>
      )}

      {/* هنا الإنبت نفسه ومعاه أيكون أو سوفيكس لو فيه */}
      <div className="relative">
        {icon && <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-slate-400">{icon}</span>}
        <input
          id={fieldId}
          className={cn(
            'w-full rounded-2xl border bg-white dark:bg-slate-700 py-2.5 text-sm text-slate-900 dark:text-white outline-none transition-colors',
            'placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/30',
            icon ? 'pl-10 pr-3' : 'px-3',
            suffix ? 'pr-10' : '',
            error ? 'border-red-300 focus:border-red-400 focus:ring-red-500/25' : 'border-slate-300 dark:border-slate-600',
            className
          )}
          {...rest}
        />
        {suffix && <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-slate-400">{suffix}</span>}
      </div>

      {error ? (
        <p className="text-xs font-medium text-red-600">{error}</p>
      ) : (
        helperText && <p className="text-xs text-slate-500">{helperText}</p>
      )}
    </div>
  );
}
