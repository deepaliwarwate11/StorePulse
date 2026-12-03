import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  UserPlus,
  Store,
  PlusSquare,
  Star,
  KeyRound,
  LogOut,
  X,
} from 'lucide-react';
import BrandLogo from '../common/BrandLogo';
import RoleAvatar from '../common/RoleAvatar';

const NAV_BY_ROLE = {
  ADMIN: [
    { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/admin/users', label: 'Manage Users', icon: Users, end: true },
    { to: '/admin/users/new', label: 'Add User', icon: UserPlus },
    { to: '/admin/stores', label: 'Manage Stores', icon: Store, end: true },
    { to: '/admin/stores/new', label: 'Add Store', icon: PlusSquare },
  ],
  USER: [
    { to: '/user/stores', label: 'Explore Stores', icon: Store },
    { to: '/user/ratings', label: 'My Ratings', icon: Star },
    { to: '/change-password', label: 'Change Password', icon: KeyRound },
  ],
  STORE_OWNER: [
    { to: '/owner/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/owner/ratings', label: 'Customer Ratings', icon: Star },
    { to: '/change-password', label: 'Change Password', icon: KeyRound },
  ],
};

const ROLE_WORKSPACE_LABELS = {
  ADMIN: 'Administration',
  USER: 'Customer Portal',
  STORE_OWNER: 'Store Management',
};

export default function Sidebar({ user, role, open, onClose, onLogout }) {
  const items = NAV_BY_ROLE[role] || [];
  const workspaceLabel = ROLE_WORKSPACE_LABELS[role] || 'Workspace';

  const navContent = (
    <div className="relative flex h-full flex-col overflow-hidden border-r border-border bg-sand/90 text-ink backdrop-blur-xl">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-16 -top-16 h-48 w-48 rounded-full opacity-20 blur-3xl"
        style={{ background: 'radial-gradient(circle, rgba(124,29,54,0.45) 0%, transparent 70%)' }}
      />

      <div className="relative flex h-16 items-center justify-between border-b border-border px-5">
        <BrandLogo />
        <button
          type="button"
          onClick={onClose}
          aria-label="Close navigation menu"
          className="rounded p-1 text-muted hover:bg-white/70 hover:text-navy lg:hidden"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="relative flex-1 overflow-y-auto px-3 py-5">
        <p className="mb-2.5 px-3 text-[11px] font-bold uppercase tracking-wider text-muted">
          {workspaceLabel}
        </p>
        <nav className="space-y-1.5" aria-label="Main navigation">
          {items.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={onClose}
                className={({ isActive }) =>
                  `group flex items-center gap-3 rounded-lg border px-3 py-2.5 text-sm font-semibold transition-all duration-200 ${
                    isActive
                      ? 'border-primary bg-primary text-white shadow-md shadow-primary/20'
                      : 'border-transparent text-ink hover:translate-x-0.5 hover:border-border hover:bg-surface/90 hover:text-navy'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <Icon
                      className={`h-4 w-4 shrink-0 ${
                        isActive ? 'text-amber-200' : 'text-primary/80 group-hover:text-primary'
                      }`}
                    />
                    <span>{item.label}</span>
                  </>
                )}
              </NavLink>
            );
          })}
        </nav>
      </div>

      <div className="relative border-t border-border p-3">
        {user && (
          <div className="mb-2.5 flex items-center gap-2.5 rounded-lg border border-border bg-surface/85 px-3 py-2.5 shadow-sm">
            <RoleAvatar role={user.role} size="sm" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-semibold text-navy">{user.name}</p>
              <p className="truncate text-[11px] text-muted">{user.email}</p>
            </div>
          </div>
        )}
        <button
          type="button"
          onClick={onLogout}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-semibold text-muted transition-colors hover:bg-surface/90 hover:text-primary"
        >
          <LogOut className="h-4 w-4 shrink-0" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden w-64 shrink-0 lg:block">{navContent}</aside>

      {open && (
        <div className="fixed inset-0 z-40 flex lg:hidden" role="dialog" aria-modal="true">
          <div
            className="fixed inset-0 bg-navy/40 backdrop-blur-sm"
            onClick={onClose}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-64 max-w-[82vw]">{navContent}</aside>
        </div>
      )}
    </>
  );
}
