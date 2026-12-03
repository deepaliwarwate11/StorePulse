export default function StatCard({ title, value, icon: Icon, subtitle, badge }) {
  return (
    <div className="glass-light group relative overflow-hidden rounded-xl p-6 transition-all duration-200 ease-out hover:-translate-y-0.5 hover:border-primary/35 hover:shadow-lg hover:shadow-navy/5">
      <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-primary via-roseaccent to-amber-500/75 transition-opacity duration-200 group-hover:opacity-100" />
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <p className="text-[11px] font-bold uppercase tracking-wider text-muted">{title}</p>
            {badge}
          </div>
          <p className="tabular-nums mt-2.5 text-3xl font-extrabold tracking-tight text-navy">
            {value}
          </p>
          {subtitle && <p className="mt-1.5 text-xs leading-relaxed text-muted">{subtitle}</p>}
        </div>
        {Icon && (
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-rose-200/80 bg-rose-50/90 text-primary transition-all duration-200 group-hover:scale-105 group-hover:border-primary group-hover:bg-primary group-hover:text-white group-hover:shadow-sm">
            <Icon className="h-5 w-5" />
          </div>
        )}
      </div>
    </div>
  );
}
