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

export default function Sidebar({ role, open, onClose, onLogout }) {
  const items = NAV_BY_ROLE[role] || [];

  const navContent = (
    <div className="flex h-full flex-col bg-navy text-slate-200">
      <div className="flex h-16 items-center justify-between border-b border-slate-800 px-5">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary text-white">
            <Star className="h-4 w-4 fill-star text-star" />
          </div>
          <div>
            <span className="text-base font-bold tracking-tight text-white">StorePulse</span>
            <p className="text-[11px] leading-none text-slate-400">Rate. Discover. Improve.</p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close navigation menu"
          className="rounded p-1 text-slate-400 hover:bg-slate-800 hover:text-white lg:hidden"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 space-y-1 px-3 py-4" aria-label="Main navigation">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-primary text-white'
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                }`
              }
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="border-t border-slate-800 p-3">
        <button
          type="button"
          onClick={onLogout}
          className="flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium text-slate-300 transition-colors hover:bg-slate-800 hover:text-white"
        >
          <LogOut className="h-4 w-4 shrink-0" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop fixed sidebar */}
      <aside className="hidden w-64 shrink-0 lg:block">{navContent}</aside>

      {/* Mobile slide-over drawer */}
      {open && (
        <div className="fixed inset-0 z-40 flex lg:hidden" role="dialog" aria-modal="true">
          <div className="fixed inset-0 bg-navy/60" onClick={onClose} aria-hidden="true" />
          <aside className="relative z-10 w-64 max-w-[80vw]">{navContent}</aside>
        </div>
      )}
    </>
  );
}
