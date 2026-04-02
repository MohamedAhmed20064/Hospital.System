// ده نظام التوست (الإشعارات الصغيرة اللي بتظهر فوق)
import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import { cn } from '../../lib/cn';

type ToastType = 'success' | 'error' | 'info'; // نوع التوست

interface ToastItem {
  id: number; // رقم مميز لكل توست
  message: string; // الرسالة اللي هتظهر
  type: ToastType; // نوع التوست
}

interface ToastContextValue {
  showToast: (message: string, type?: ToastType) => void; // دالة بتظهر التوست
}

const ToastContext = createContext<ToastContextValue | null>(null);

// ده البروفايدر اللي بتحطه حوالين التطبيق كله
export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  // دالة بتشيل التوست بعد شوية
  const removeToast = useCallback((id: number) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  // دالة بتظهر التوست وبتشيله بعد 3 ثواني
  const showToast = useCallback(
    (message: string, type: ToastType = 'info') => {
      const id = Date.now() + Math.floor(Math.random() * 1000);
      setToasts((prev) => [...prev, { id, message, type }]);
      setTimeout(() => removeToast(id), 3200);
    },
    [removeToast]
  );

  const value = useMemo(() => ({ showToast }), [showToast]);

  // هنا بنعرض التوستات فوق كل حاجة
  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        aria-live="polite"
        aria-atomic="true"
        className="pointer-events-none fixed right-4 top-4 z-[70] flex w-full max-w-sm flex-col gap-2"
      >
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={cn(
              'pointer-events-auto rounded-lg border px-4 py-3 text-sm shadow-lg backdrop-blur',
              toast.type === 'success' && 'border-emerald-200 bg-emerald-50 text-emerald-900',
              toast.type === 'error' && 'border-red-200 bg-red-50 text-red-900',
              toast.type === 'info' && 'border-slate-200 bg-white text-slate-800'
            )}
          >
            <div className="flex items-start justify-between gap-2">
              <p>{toast.message}</p>
              <button
                className="text-xs font-semibold uppercase tracking-wide opacity-70 transition-opacity hover:opacity-100"
                onClick={() => removeToast(toast.id)}
              >
                Close
              </button>
            </div>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used inside ToastProvider');
  }
  return context;
}
