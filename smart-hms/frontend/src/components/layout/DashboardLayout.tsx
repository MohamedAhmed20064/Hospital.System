/* ProvoHeal-style DashboardLayout — @provoheal-redesign */
import { useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import Topbar from './Topbar';
import ChatBot from '../ai/ChatBot';

export default function DashboardLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setSidebarOpen(false);
  }, [location.pathname]);

  return (
    <div className="min-h-screen bg-[#f0f4f8] transition-colors duration-300 dark:bg-slate-900">
      <div className="relative flex min-h-screen">
        <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
        <div className="flex min-w-0 flex-1 flex-col relative">
          <Topbar onMenuToggle={() => setSidebarOpen((prev) => !prev)} />
          <main className="relative z-10 flex-1 overflow-auto p-4 sm:p-6">
            <div key={location.pathname} className="animate-route-fade">
              <Outlet />
            </div>
          </main>
        </div>
      </div>
      <ChatBot />
    </div>
  );
}
