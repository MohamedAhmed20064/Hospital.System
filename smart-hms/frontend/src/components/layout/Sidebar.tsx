/* ProvoHeal-style Sidebar — @provoheal-redesign
   Original sidebar preserved via git history. */
import { useEffect, useRef, useState, type ComponentType, type SVGProps } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { CalendarIcon, DashboardIcon, DatasetIcon, DoctorsIcon, HMSLogo, PatientsIcon, ReportsIcon, SettingsIcon, UsersIcon, SearchIcon } from '../../lib/icons';
import { useAuthStore } from '../../store/authStore';
import { SIDEBAR_PERMISSIONS, type Role } from '../../lib/permissions';
import Badge from '../ui/Badge';

type IconType = ComponentType<SVGProps<SVGSVGElement>>;

// key: used for permission lookup in SIDEBAR_PERMISSIONS
// Messages icon (using lucide-react MessageSquare as a wrapper)
function MessagesIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
    </svg>
  );
}

// Room Management icon (Module 11)
function RoomsIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M3 21h18M3 7v14M21 7v14M6 11h4M6 15h4M14 11h4M14 15h4M10 21V7l2-4 2 4v14" />
    </svg>
  );
}

// Help Center icon
function HelpCenterIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" {...props}>
      <circle cx="12" cy="12" r="10" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M9.09 9a3 3 0 015.83 1c0 2-3 3-3 3" />
      <line x1="12" y1="17" x2="12.01" y2="17" />
    </svg>
  );
}

// Pharmacy icon (Module 12)
function PharmacyIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 3h6v2H9V3zM12 8v4m-2 0h4M5.5 21h13a1.5 1.5 0 001.5-1.5v-12A1.5 1.5 0 0018.5 6h-13A1.5 1.5 0 004 7.5v12A1.5 1.5 0 005.5 21z" />
    </svg>
  );
}

// Prescription icon
function PrescriptionIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
    </svg>
  );
}

const navItems: Array<{ to: string; label: string; icon: IconType; key: string; badge?: number }> = [
  { to: '/dashboard', label: 'Overview', icon: DashboardIcon, key: 'dashboard' },
  { to: '/dashboard/appointments', label: 'Appointments', icon: CalendarIcon, key: 'appointments' },
  { to: '/dashboard/doctors', label: 'Doctors', icon: DoctorsIcon, key: 'doctors' },
  { to: '/dashboard/patients', label: 'Patients', icon: PatientsIcon, key: 'patients' },
  { to: '/dashboard/reports', label: 'Reports', icon: ReportsIcon, key: 'reports' },
  { to: '/dashboard/messages', label: 'Messages', icon: MessagesIcon, key: 'messages', badge: 5 },
  { to: '/dashboard/prescriptions', label: 'Prescriptions', icon: PrescriptionIcon, key: 'prescriptions' },
  { to: '/dashboard/rooms', label: 'Rooms Management', icon: RoomsIcon, key: 'rooms' },
  { to: '/dashboard/pharmacy', label: 'Pharmacy', icon: PharmacyIcon, key: 'pharmacy' },
  { to: '/dashboard/help-center', label: 'Help Center', icon: HelpCenterIcon, key: 'help-center' },
  { to: '/dashboard/dataset-analytics', label: 'Dataset Analytics', icon: DatasetIcon, key: 'dataset-analytics' },
  { to: '/dashboard/users', label: 'Users', icon: UsersIcon, key: 'users' },
  { to: '/dashboard/settings', label: 'Settings', icon: SettingsIcon, key: 'settings' },
];

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function Sidebar({ isOpen, onClose }: SidebarProps) {
  const user = useAuthStore((state) => state.user);
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const sidebarRef = useRef<HTMLElement>(null);

  // Close on Escape key
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) onClose();
    };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [isOpen, onClose]);

  return (
    <>
      {isOpen && <div className="fixed inset-0 z-20 bg-slate-950/55 backdrop-blur-[2px] lg:hidden" onClick={onClose} aria-label="Close navigation" />}

      <aside
        ref={sidebarRef}
        className={`fixed inset-y-0 left-0 z-30 flex w-72 flex-col overflow-hidden bg-[#0f1a2e] text-slate-200 shadow-2xl transition-transform duration-300 ease-out lg:static lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
        aria-label="Primary navigation"
        role="navigation"
      >
        {/* Logo / Brand */}
        <div className="px-6 pb-4 pt-7">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 shadow-lg shadow-blue-600/30">
              <svg className="h-5 w-5 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v12m-6-6h12" />
              </svg>
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-wide text-white">IVORA</h1>
            </div>
          </div>
        </div>

        {/* Search bar */}
        <div className="px-5 pb-5">
          <div className="relative">
            <SearchIcon className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              placeholder="Search here..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              aria-label="Search navigation"
              className="h-10 w-full rounded-xl bg-slate-800/60 pl-10 pr-10 text-sm text-slate-300 placeholder-slate-500 outline-none transition-all duration-200 focus:bg-slate-800 focus:ring-2 focus:ring-blue-500/50"
            />
            <div className="absolute right-3 top-1/2 -translate-y-1/2">
              <svg className="h-4 w-4 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
              </svg>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-0.5 overflow-y-auto scroll-smooth px-4" aria-label="Main menu">
          {navItems
            .filter((item) => {
              const allowed = SIDEBAR_PERMISSIONS[item.key];
              return !allowed || (user?.role && allowed.includes(user.role as Role));
            })
            .filter((item) => !searchQuery || item.label.toLowerCase().includes(searchQuery.toLowerCase()))
            .map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/dashboard'}
              onClick={onClose}
              className={({ isActive }) =>
                `group relative flex items-center gap-3.5 rounded-xl px-4 py-2.5 text-[13px] font-medium transition-all duration-200 ${
                  isActive
                    ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/25'
                    : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {/* Green active indicator bar */}
                  <span
                    className={`absolute left-0 top-1/2 h-8 w-1 -translate-y-1/2 rounded-r-full bg-emerald-400 transition-all duration-300 ${
                      isActive ? 'opacity-100' : 'opacity-0'
                    }`}
                  />
                  <item.icon className={`h-[18px] w-[18px] flex-shrink-0 transition-transform duration-200 group-hover:scale-110 ${isActive ? 'text-white' : ''}`} />
                  <span>{item.label}</span>
                  {item.badge && (
                    <span className="ml-auto flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white">
                      {item.badge}
                    </span>
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Help Center - bottom */}
        <div className="px-5 pb-6 pt-4">
          <div className="rounded-xl bg-gradient-to-br from-slate-800/80 to-slate-800/40 p-4">
            <div className="mb-3 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-amber-400 to-amber-600 shadow-lg shadow-amber-500/20">
                <svg className="h-5 w-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 5.636l-3.536 3.536m0 5.656l3.536 3.536M9.172 9.172L5.636 5.636m3.536 9.192l-3.536 3.536M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-5 0a4 4 0 11-8 0 4 4 0 018 0z" />
                </svg>
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-white">Help Center</p>
                <p className="text-xs text-slate-400">Having trouble?</p>
              </div>
            </div>
            <button
              onClick={() => { navigate('/dashboard/help-center'); onClose(); }}
              className="focus-ring w-full rounded-lg bg-blue-600 py-2 text-xs font-semibold text-white transition-all duration-200 hover:bg-blue-700 hover:shadow-lg hover:shadow-blue-600/20 active:scale-[0.98]"
            >
              Go to Help Center
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
