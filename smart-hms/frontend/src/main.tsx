
// استيراد مكتبة React الأساسية
import React from 'react';
// استيراد أداة إنشاء الجذر لتطبيق React
import ReactDOM from 'react-dom/client';
// استيراد أداة الراوتر لإدارة التنقل بين الصفحات
import { BrowserRouter } from 'react-router-dom';
// استيراد مزود Google OAuth
import { GoogleOAuthProvider } from '@react-oauth/google';
// استيراد المكون الرئيسي للتطبيق
import App from './App';
// استيراد ملف الأنماط الرئيسي
import './index.css';
// استيراد مكون معالجة الأخطاء العامة
import ErrorBoundary from './components/ErrorBoundary';
// استيراد مزود الإشعارات (التوست)
import { ToastProvider } from './components/ui/Toast';

// احصل على Google Client ID من متغيرات البيئة
const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID || '';

// إنشاء جذر التطبيق وبدء عملية العرض
ReactDOM.createRoot(document.getElementById('root')!).render(
  // React.StrictMode يساعد في اكتشاف المشاكل أثناء التطوير
  <React.StrictMode>
    {/* ErrorBoundary يلتقط أي أخطاء غير متوقعة ويعرض رسالة مناسبة */}
    <ErrorBoundary>
      {/* GoogleOAuthProvider يوفر تكامل تسجيل الدخول بجوجل */}
      <GoogleOAuthProvider clientId={googleClientId}>
        {/* ToastProvider يوفر نظام إشعارات للتطبيق */}
        <ToastProvider>
          {/* BrowserRouter يدير التنقل بين الصفحات */}
          <BrowserRouter>
            {/* المكون الرئيسي للتطبيق */}
            <App />
          </BrowserRouter>
        </ToastProvider>
      </GoogleOAuthProvider>
    </ErrorBoundary>
  </React.StrictMode>
);
