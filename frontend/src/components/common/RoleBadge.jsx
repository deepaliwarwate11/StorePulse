const ROLE_STYLES = {
  ADMIN: 'bg-navy/10 text-navy border-navy/20',
  STORE_OWNER: 'bg-blue-50 text-primary border-blue-200',
  USER: 'bg-slate-100 text-slate-700 border-slate-200',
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
      className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium ${style}`}
    >
      {label}
    </span>
  );
}
