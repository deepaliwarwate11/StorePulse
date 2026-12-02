import { Menu } from 'lucide-react';
import RoleBadge from '../common/RoleBadge';

export default function Navbar({ user, title, onMenuClick }) {
  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-border bg-white px-4 sm:px-6">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Open navigation menu"
          className="rounded-md p-2 text-muted hover:bg-slate-100 hover:text-ink lg:hidden"
        >
          <Menu className="h-5 w-5" />
        </button>
        <h1 className="text-lg font-semibold text-navy">{title}</h1>
      </div>

      {user && (
        <div className="flex items-center gap-3">
          <div className="hidden text-right sm:block">
            <p className="max-w-[220px] truncate text-sm font-medium text-ink">{user.name}</p>
            <p className="max-w-[220px] truncate text-xs text-muted">{user.email}</p>
          </div>
          <RoleBadge role={user.role} />
        </div>
      )}
    </header>
  );
}
