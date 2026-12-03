import { Menu } from 'lucide-react';
import RoleBadge from '../common/RoleBadge';
import RoleAvatar from '../common/RoleAvatar';

const PORTAL_NAMES = {
  ADMIN: 'Administrator Console',
  USER: 'Customer Workspace',
  STORE_OWNER: 'Store Owner Portal',
};

export default function Navbar({ user, title, onMenuClick }) {
  const portalLabel = PORTAL_NAMES[user?.role] || 'StorePulse';

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-border bg-surface/85 px-4 backdrop-blur-xl sm:px-6 lg:px-8">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Open navigation menu"
          className="rounded-md border border-border bg-white p-2 text-muted hover:bg-sand hover:text-navy lg:hidden"
        >
          <Menu className="h-4 w-4" />
        </button>
        <div>
          <p className="text-[11px] font-bold uppercase tracking-wider text-primary">
            {portalLabel}
          </p>
          <h1 className="text-base font-bold leading-tight text-navy sm:text-lg">{title}</h1>
        </div>
      </div>

      {user && (
        <div className="flex items-center gap-3">
          <div className="hidden border-r border-border pr-3 text-right sm:block">
            <p className="max-w-[220px] truncate text-sm font-semibold text-ink">{user.name}</p>
            <p className="max-w-[220px] truncate text-xs text-muted">{user.email}</p>
          </div>
          <RoleAvatar role={user.role} size="sm" />
          <RoleBadge role={user.role} />
        </div>
      )}
    </header>
  );
}
