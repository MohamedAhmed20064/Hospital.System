import { useNavigate } from 'react-router-dom';
import PageContainer from '../components/ui/PageContainer';
import Button from '../components/ui/Button';
import { useAuthStore } from '../store/authStore';

export default function AccessDenied() {
  const navigate = useNavigate();
  const role = useAuthStore((s) => s.user?.role);

  return (
    <PageContainer className="flex min-h-[60vh] items-center justify-center">
      <div className="text-center space-y-4">
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-red-100 dark:bg-red-900/30">
          <svg className="h-10 w-10 text-red-500" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M18.364 18.364A9 9 0 0 0 5.636 5.636m12.728 12.728A9 9 0 0 1 5.636 5.636m12.728 12.728L5.636 5.636" />
          </svg>
        </div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Access Denied</h1>
        <p className="text-slate-500 dark:text-slate-400 max-w-md mx-auto">
          You don't have permission to access this page. Your current role is{' '}
          <span className="font-semibold text-slate-700 dark:text-slate-300">{role || 'Unknown'}</span>.
        </p>
        <p className="text-sm text-slate-400 dark:text-slate-500">
          Contact the system administrator if you believe this is an error.
        </p>
        <div className="pt-2">
          <Button onClick={() => navigate('/dashboard')} variant="primary">
            Back to Dashboard
          </Button>
        </div>
      </div>
    </PageContainer>
  );
}
