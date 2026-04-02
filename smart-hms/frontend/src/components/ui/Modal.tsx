
// ده مودال (شباك منبثق) بيظهر فوق الصفحة لأي محتوى انت عايزه
import { useEffect } from 'react';

interface ModalProps {
  isOpen: boolean; // لو true المودال بيظهر
  onClose: () => void; // دالة بتقفل المودال
  title: string; // عنوان المودال
  children: React.ReactNode; // أي محتوى جوا المودال
  size?: 'sm' | 'md' | 'lg'; // حجم المودال
}

export default function Modal({ isOpen, onClose, title, children, size = 'md' }: ModalProps) {
  // هنا بنسمع على زرار Esc عشان نقفل المودال لو اتضغط
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  // لو المودال مش مفتوح بيرجع null
  if (!isOpen) return null;

  // هنا بنحدد حجم المودال
  const sizeClass = {
    sm: 'max-w-md',
    md: 'max-w-lg',
    lg: 'max-w-2xl',
  }[size];

  // هنا شكل المودال نفسه
  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
      {/* خلفية سودة بتقفل المودال لو ضغطت عليها */}
      <div className="fixed inset-0 bg-black/50" onClick={onClose} aria-hidden="true" />
      <div
        className={`relative w-full ${sizeClass} max-h-[95vh] sm:max-h-[90vh] overflow-y-auto rounded-t-2xl sm:rounded-2xl bg-white dark:bg-slate-800 shadow-xl animate-fade-in-up`}
        role="dialog"
        aria-modal="true"
        aria-label={title}
      >
        {/* الهيدر بتاع المودال */}
        <div className="flex items-center justify-between px-4 sm:px-6 py-3 sm:py-4 border-b border-gray-100 dark:border-slate-700">
          <h3 className="text-base sm:text-lg font-semibold text-gray-900 dark:text-white">{title}</h3>
          <button
            onClick={onClose}
            className="p-2 -mr-1 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-700 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 min-w-[44px] min-h-[44px] flex items-center justify-center"
            aria-label="Close dialog"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        <div className="p-4 sm:p-6">{children}</div>
      </div>
    </div>
  );
}
