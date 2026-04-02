
// استيراد الأدوات اللازمة من React لإنشاء مكون صنفي يدعم معالجة الأخطاء
import { Component, type ErrorInfo, type ReactNode } from 'react';


// خصائص المكون: يستقبل عناصر فرعية ليعرضها
interface ErrorBoundaryProps {
  children: ReactNode;
}


// حالة المكون: هل هناك خطأ أم لا
interface ErrorBoundaryState {
  hasError: boolean;
}


// مكون صنفي لمعالجة الأخطاء غير المتوقعة في واجهة المستخدم
export default class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  // الحالة الافتراضية: لا يوجد خطأ
  state: ErrorBoundaryState = { hasError: false };

  // دالة React تُستدعى عند حدوث خطأ في العناصر الأبناء
  static getDerivedStateFromError() {
    return { hasError: true };
  }

  // تسجيل تفاصيل الخطأ في وحدة التحكم (Console)
  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Unhandled UI error:', error, info);
  }

  render() {
    // إذا حدث خطأ، يتم عرض رسالة خطأ ودعوة لإعادة تحميل الصفحة
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
          <div className="max-w-md rounded-xl border border-red-200 bg-white p-6 text-center shadow-sm">
            <h1 className="text-lg font-semibold text-slate-900">Something went wrong</h1>
            <p className="mt-2 text-sm text-slate-600">
              The page encountered an unexpected error. Refresh the page to continue.
            </p>
            <button
              className="mt-4 rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white hover:bg-primary-700"
              onClick={() => window.location.reload()}
            >
              Reload
            </button>
          </div>
        </div>
      );
    }

    // إذا لم يوجد خطأ، يتم عرض العناصر الأبناء بشكل طبيعي
    return this.props.children;
  }
}
