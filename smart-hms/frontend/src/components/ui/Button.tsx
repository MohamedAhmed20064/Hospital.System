
// استيراد نوع خصائص زر HTML من React
import type { ButtonHTMLAttributes } from 'react';
// استيراد دالة دمج الأصناف (class names)
import { cn } from '../../lib/cn';


// أنواع الزر (ألوان وأشكال مختلفة)
type Variant = 'primary' | 'secondary' | 'danger' | 'ghost';
// أحجام الزر
type Size = 'sm' | 'md' | 'lg';


// خصائص الزر المخصصة بالإضافة لخصائص زر HTML الافتراضية
interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant; // نوع الزر
  size?: Size; // حجم الزر
  loading?: boolean; // هل الزر في حالة تحميل
}


// الأصناف الخاصة بكل نوع زر
const variantClasses: Record<Variant, string> = {
  primary: 'bg-primary-600 text-white hover:bg-primary-700 active:bg-primary-800 focus-visible:ring-primary-500',
  secondary: 'bg-white dark:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-600 active:bg-slate-100 dark:active:bg-slate-500 focus-visible:ring-slate-400',
  danger: 'bg-red-600 text-white hover:bg-red-700 active:bg-red-800 focus-visible:ring-red-500',
  ghost: 'bg-transparent text-slate-700 hover:bg-slate-100 active:bg-slate-200 focus-visible:ring-slate-400 shadow-none',
};

// الأصناف الخاصة بكل حجم زر
const sizeClasses: Record<Size, string> = {
  sm: 'h-9 px-3.5 text-xs',
  md: 'h-10 px-4 text-sm',
  lg: 'h-11 px-5 text-sm',
};


// مكون زر قابل للتخصيص (نوع، حجم، حالة تحميل)
export default function Button({
  variant = 'primary', // النوع الافتراضي
  size = 'md', // الحجم الافتراضي
  loading = false, // افتراضي: ليس في حالة تحميل
  disabled,
  type = 'button',
  className,
  children,
  ...rest
}: ButtonProps) {
  return (
    <button
      className={cn(
        // أصناف الزر الأساسية
        'inline-flex items-center justify-center gap-2 rounded-2xl font-medium shadow-md',
        'transition-all duration-200 hover:-translate-y-[1px] active:translate-y-0',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2',
        'disabled:cursor-not-allowed disabled:opacity-60',
        // أصناف النوع والحجم
        variantClasses[variant],
        sizeClasses[size],
        className
      )}
      // تعطيل الزر إذا كان معطل أو في حالة تحميل
      disabled={disabled || loading}
      type={type}
      {...rest}
    >
      {/* إذا كان الزر في حالة تحميل، عرض مؤشر تحميل ونص */}
      {loading ? (
        <>
          <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-current border-r-transparent" />
          Working...
        </>
      ) : (
        // إذا لم يكن في حالة تحميل، عرض العناصر الأبناء (النص أو الأيقونة)
        children
      )}
    </button>
  );
}
