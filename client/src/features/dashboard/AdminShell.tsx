import { useState } from 'react';
import { Navigate, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '@/features/admin-auth/AuthContext';
import { ChangePasswordModal } from '@/features/admin-auth/ChangePasswordModal';
import { PublishBanner } from './PublishBanner';

export function AdminShell() {
  const navigate = useNavigate();
  const { user, isLoading, logout } = useAuth();
  const [showPasswordModal, setShowPasswordModal] = useState(false);

  if (isLoading) {
    return (
      <div className="admin-ui flex min-h-screen items-center justify-center">
        <div className="text-center">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-emerald-800 border-t-transparent" />
          <p className="mt-2 text-xs font-medium text-stone-600">
            Verifying administrator session...
          </p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/admin/login" replace />;
  }

  const navItems = [
    { label: 'Overview', to: '/admin', end: true },
    { label: 'Content & Sections', to: '/admin/content' },
    { label: 'Theme Customizer', to: '/admin/theme' },
    { label: 'Dental Services', to: '/admin/services' },
    { label: 'Patient Reviews', to: '/admin/reviews' },
    { label: 'Appointments', to: '/admin/appointments' },
    { label: 'Media Library', to: '/admin/media' },
    { label: 'Revision History', to: '/admin/revisions' },
  ];

  return (
    <div className="admin-ui min-h-screen lg:grid lg:grid-cols-[16.5rem_minmax(0,1fr)]">
      <aside className="admin-side flex flex-col gap-4 p-4 lg:sticky lg:top-0 lg:h-screen lg:gap-8 lg:p-5">
        <div className="flex items-center gap-3 px-1">
          <img src="/favicon.svg" alt="" className="h-11 w-11" />
          <div>
            <h1 className="text-lg font-bold leading-tight !text-white">Clinic CMS</h1>
            <p className="text-sm text-white/70">Administrator portal</p>
          </div>
        </div>
        <nav aria-label="Dashboard" className="admin-nav">
          {navItems.map((item) => (
            <NavLink key={item.to} to={item.to} end={item.end}>
              {item.label}
            </NavLink>
          ))}
        </nav>
      </aside>

      <div className="min-w-0">
        <header className="flex flex-wrap items-center justify-end gap-x-2 gap-y-1 px-4 pt-4 text-sm font-semibold sm:px-8">
          <span className="mr-auto font-medium text-stone-500">{user.email}</span>
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-full px-4 py-2 hover:bg-white"
          >
            Public site
          </a>
          <button
            type="button"
            onClick={() => setShowPasswordModal(true)}
            className="rounded-full px-4 py-2 hover:bg-white"
          >
            Change Password
          </button>
          <button
            type="button"
            onClick={async () => {
              await logout();
              navigate('/admin/login');
            }}
            className="rounded-full border-2 border-stone-900 px-4 py-1.5 hover:bg-stone-900 hover:text-white"
          >
            Sign Out
          </button>
        </header>
        <main className="space-y-5 px-4 py-6 sm:px-8">
          <PublishBanner />
          <Outlet />
        </main>
      </div>

      <ChangePasswordModal
        isOpen={showPasswordModal || user.mustChangePassword}
        onSuccess={() => setShowPasswordModal(false)}
        isMandatory={user.mustChangePassword}
      />
    </div>
  );
}
