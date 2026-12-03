import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import Sidebar from './Sidebar';
import Navbar from './Navbar';

export default function DashboardLayout({ title, children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    showToast('You have been logged out.', 'success');
    navigate('/login', { replace: true });
  };

  return (
    <div className="flex min-h-screen bg-canvas">
      <Sidebar
        user={user}
        role={user?.role}
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onLogout={handleLogout}
      />

      <div className="relative flex min-w-0 flex-1 flex-col overflow-x-hidden">
        {/* Warm Wine & Champagne continuous ambient glows on light beige canvas */}
        <div
          aria-hidden="true"
          className="animate-float-slow pointer-events-none fixed right-0 top-0 h-96 w-96 rounded-full opacity-25 blur-3xl"
          style={{ background: 'radial-gradient(circle, rgba(166,52,80,0.25) 0%, transparent 70%)' }}
        />
        <div
          aria-hidden="true"
          className="animate-float-reverse pointer-events-none fixed bottom-0 left-64 h-80 w-80 rounded-full opacity-20 blur-3xl"
          style={{ background: 'radial-gradient(circle, rgba(217,119,6,0.22) 0%, transparent 70%)' }}
        />

        <Navbar user={user} title={title} onMenuClick={() => setSidebarOpen(true)} />
        <main className="relative flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl">{children}</div>
        </main>
      </div>
    </div>
  );
}
