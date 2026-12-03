const ROLE_STYLES = {
  ADMIN: 'bg-navy text-canvas border-navy',
  STORE_OWNER: 'bg-amber-50 text-amber-900 border-amber-300',
  USER: 'bg-rose-50 text-primary border-rose-200',
};

const ROLE_LABELS = {
  ADMIN: 'Administrator',
  STORE_OWNER: 'Store Owner',
  USER: 'Normal User',
};

export default function RoleBadge({ role }) {
  const style = ROLE_STYLES[role] || ROLE_STYLES.USER;
  const label = ROLE_LABELS[role] || role;

  return (
    <span
      className={`inline-flex items-center rounded-md border px-2.5 py-0.5 text-[11px] font-semibold tracking-wide ${style}`}
    >
      {label}
    </span>
  );
}
