
// ده كونتينر للصفحة كلها عشان يبقى فيه مارجن وسنترينج وكده
import type { ReactNode } from 'react';
import { cn } from '../../lib/cn';

interface PageContainerProps {
  children: ReactNode; // كل اللي هيتعرض جوا الصفحة
  className?: string; // لو عايز تزود ستايل
  maxWidth?: 'default' | 'wide' | 'full'; // أقصى عرض للصفحة
}

// هنا بنحدد الكلاسات حسب العرض
const maxWidthClass: Record<NonNullable<PageContainerProps['maxWidth']>, string> = {
  default: 'max-w-7xl',
  wide: 'max-w-[92rem]',
  full: 'max-w-none',
};

export default function PageContainer({ children, className, maxWidth = 'default' }: PageContainerProps) {
  // بيرجع ديف فيها كل الصفحة متزبطة في النص
  return <div className={cn('mx-auto w-full px-0 py-2 sm:py-3', maxWidthClass[maxWidth], className)}>{children}</div>;
}
