
// استيراد الأدوات الأساسية من مكتبة الراوتر لإدارة التنقل بين الصفحات
import { Navigate, Route, Routes } from 'react-router-dom';
// استيراد أدوات React للتعامل مع التحميل الكسول (Lazy Loading)
import { lazy, Suspense } from 'react';
// استيراد مكونات التخطيط والحماية والتحميل
import DashboardLayout from './components/layout/DashboardLayout'; // تخطيط لوحة التحكم
import ProtectedRoute from './routes/ProtectedRoute'; // حماية المسارات الخاصة
import PageLoader from './components/PageLoader'; // مكون تحميل أثناء انتظار تحميل الصفحة
import { ROUTE_PERMISSIONS } from './lib/permissions'; // صلاحيات المسارات

// استيراد صفحات تسجيل الدخول والتسجيل بشكل مباشر لسرعة الوصول
import Login from './pages/Login';
import Register from './pages/Register';

// استيراد الصفحات الأخرى بشكل كسول لتحسين الأداء
const LandingPage = lazy(() => import('./pages/LandingPage'));
const Dashboard = lazy(() => import('./pages/Dashboard'));
const Patients = lazy(() => import('./pages/Patients'));
const Doctors = lazy(() => import('./pages/Doctors'));
const Appointments = lazy(() => import('./pages/Appointments'));
const Reports = lazy(() => import('./pages/Reports'));
const Users = lazy(() => import('./pages/Users'));
const Settings = lazy(() => import('./pages/Settings'));
const DatasetAnalytics = lazy(() => import('./pages/DatasetAnalytics'));
const AccessDenied = lazy(() => import('./pages/AccessDenied'));
const Messages = lazy(() => import('./pages/Messages'));
const Prescriptions = lazy(() => import('./pages/Prescriptions'));
const RoomsManagement = lazy(() => import('./pages/RoomsManagement')); // Room Management (Module 11)
const Pharmacy = lazy(() => import('./pages/Pharmacy')); // Pharmacy Management (Module 12)
const HelpCenter = lazy(() => import('./pages/HelpCenter')); // Help Center


// الدالة الرئيسية للتطبيق
function App() {
  return (
    // Suspense يستخدم لعرض مكون تحميل أثناء تحميل الصفحات الكسولة
    <Suspense fallback={<PageLoader />}>
      <Routes>
        {/* المسارات العامة المتاحة للجميع */}
        <Route path="/" element={<LandingPage />} /> {/* الصفحة الرئيسية */}
        <Route path="/login" element={<Login />} /> {/* صفحة تسجيل الدخول */}
        <Route path="/register" element={<Register />} /> {/* صفحة إنشاء حساب */}

        {/* مسارات لوحة التحكم المحمية (تتطلب تسجيل الدخول) */}
        <Route
          path="/dashboard"
          element={
            // ProtectedRoute يتحقق من صلاحية المستخدم قبل عرض لوحة التحكم
            <ProtectedRoute>
              <DashboardLayout /> {/* تخطيط لوحة التحكم */}
            </ProtectedRoute>
          }
        >
          {/* صفحات لوحة التحكم الفرعية */}
          <Route index element={<Dashboard />} /> {/* لوحة المعلومات */}
          <Route path="patients" element={<Patients />} /> {/* إدارة المرضى */}
          <Route path="doctors" element={<ProtectedRoute allowedRoles={ROUTE_PERMISSIONS['/dashboard/doctors']}><Doctors /></ProtectedRoute>} /> {/* إدارة الأطباء */}
          <Route path="appointments" element={<Appointments />} /> {/* المواعيد */}
          <Route path="reports" element={<ProtectedRoute allowedRoles={ROUTE_PERMISSIONS['/dashboard/reports']}><Reports /></ProtectedRoute>} /> {/* التقارير */}
          <Route path="dataset-analytics" element={<ProtectedRoute allowedRoles={ROUTE_PERMISSIONS['/dashboard/dataset-analytics']}><DatasetAnalytics /></ProtectedRoute>} /> {/* تحليلات الداتا سيت */}
          <Route path="users" element={<ProtectedRoute allowedRoles={ROUTE_PERMISSIONS['/dashboard/users']}><Users /></ProtectedRoute>} /> {/* المستخدمين */}
          <Route path="messages" element={<ProtectedRoute allowedRoles={ROUTE_PERMISSIONS['/dashboard/messages']}><Messages /></ProtectedRoute>} /> {/* الرسائل */}
          <Route path="prescriptions" element={<ProtectedRoute allowedRoles={ROUTE_PERMISSIONS['/dashboard/prescriptions']}><Prescriptions /></ProtectedRoute>} /> {/* الوصفات الطبية */}
          <Route path="rooms" element={<ProtectedRoute allowedRoles={ROUTE_PERMISSIONS['/dashboard/rooms']}><RoomsManagement /></ProtectedRoute>} /> {/* إدارة الغرف - Room Management (Module 11) */}
          <Route path="pharmacy" element={<ProtectedRoute allowedRoles={ROUTE_PERMISSIONS['/dashboard/pharmacy']}><Pharmacy /></ProtectedRoute>} /> {/* الصيدلية - Pharmacy Management (Module 12) */}
          <Route path="help-center" element={<ProtectedRoute allowedRoles={ROUTE_PERMISSIONS['/dashboard/help-center']}><HelpCenter /></ProtectedRoute>} /> {/* مركز المساعدة - Help Center */}
          <Route path="settings" element={<Settings />} /> {/* الإعدادات */}
          <Route path="access-denied" element={<AccessDenied />} /> {/* صفحة رفض الوصول */}
        </Route>
        {/* أي مسار غير معرف يعيد المستخدم للصفحة الرئيسية */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  );
}


// تصدير مكون التطبيق الرئيسي
export default App;
