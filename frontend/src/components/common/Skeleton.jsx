export function Skeleton({ className = '' }) {
  return (
    <div
      aria-hidden="true"
      className={`skeleton-shimmer rounded-md ${className}`}
    />
  );
}

export function StatCardSkeleton() {
  return (
    <div className="glass-light relative overflow-hidden rounded-xl p-6" aria-hidden="true">
      <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-primary/25 via-roseaccent/25 to-amber-500/25" />
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 space-y-3">
          <Skeleton className="h-3 w-28" />
          <Skeleton className="h-8 w-20" />
          <Skeleton className="h-3 w-44" />
        </div>
        <Skeleton className="h-11 w-11 shrink-0 rounded-xl" />
      </div>
    </div>
  );
}

export function AdminDashboardSkeleton() {
  return (
    <div className="space-y-6" role="status" aria-label="Loading platform statistics">
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
        <StatCardSkeleton />
        <StatCardSkeleton />
        <StatCardSkeleton />
      </div>

      <div className="glass-light overflow-hidden rounded-xl">
        <div className="border-b border-border/80 bg-sand/60 px-6 py-4 space-y-2">
          <Skeleton className="h-4 w-44" />
          <Skeleton className="h-3 w-72" />
        </div>
        <div className="grid grid-cols-1 divide-y divide-border sm:grid-cols-2 sm:divide-x sm:divide-y-0 lg:grid-cols-4">
          {[1, 2, 3, 4].map((idx) => (
            <div key={idx} className="flex items-center justify-between p-5">
              <div className="flex items-center gap-3.5">
                <Skeleton className="h-10 w-10 rounded-lg" />
                <div className="space-y-2">
                  <Skeleton className="h-3.5 w-24" />
                  <Skeleton className="h-3 w-32" />
                </div>
              </div>
              <Skeleton className="h-4 w-4 rounded" />
            </div>
          ))}
        </div>
      </div>
      <span className="sr-only">Loading platform statistics...</span>
    </div>
  );
}

export function OwnerDashboardSkeleton() {
  return (
    <div className="space-y-6" role="status" aria-label="Loading store owner dashboard">
      <div className="glass-light overflow-hidden rounded-xl">
        <div className="border-b border-border/80 bg-sand/60 px-6 py-4">
          <Skeleton className="h-3 w-36" />
        </div>
        <div className="flex flex-wrap items-start justify-between gap-4 p-6">
          <div className="space-y-3">
            <Skeleton className="h-6 w-64" />
            <Skeleton className="h-3.5 w-48" />
            <Skeleton className="h-3.5 w-72" />
          </div>
          <Skeleton className="h-9 w-44 rounded-lg" />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <StatCardSkeleton />
        <StatCardSkeleton />
      </div>
      <span className="sr-only">Loading your store overview...</span>
    </div>
  );
}

export function TableSkeleton({ columns = 5, rows = 6 }) {
  return (
    <div className="glass-light overflow-hidden rounded-xl" role="status" aria-label="Loading table data">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-border/80">
          <thead className="border-b border-border/80 bg-sand/70">
            <tr>
              {Array.from({ length: columns }).map((_, idx) => (
                <th key={idx} className="px-5 py-3.5 text-left">
                  <Skeleton className="h-3 w-20" />
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border/70 bg-surface/85">
            {Array.from({ length: rows }).map((_, rowIdx) => (
              <tr key={rowIdx}>
                {Array.from({ length: columns }).map((__, colIdx) => (
                  <td key={colIdx} className="px-5 py-4">
                    <Skeleton
                      className={`h-3.5 ${
                        colIdx === 0 ? 'w-36' : colIdx === columns - 1 ? 'w-20' : 'w-28'
                      }`}
                    />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="flex items-center justify-between border-t border-border bg-sand/50 px-5 py-3">
        <Skeleton className="h-3 w-40" />
        <div className="flex items-center gap-2">
          <Skeleton className="h-7 w-20 rounded-lg" />
          <Skeleton className="h-3 w-16" />
          <Skeleton className="h-7 w-16 rounded-lg" />
        </div>
      </div>
      <span className="sr-only">Loading table data...</span>
    </div>
  );
}

export function StoreGridSkeleton({ count = 6 }) {
  return (
    <div className="space-y-4" role="status" aria-label="Loading registered stores">
      <Skeleton className="h-3.5 w-48" />
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: count }).map((_, idx) => (
          <div key={idx} className="glass-light overflow-hidden rounded-xl">
            <div className="h-1 w-full bg-gradient-to-r from-primary/25 to-amber-500/25" />
            <div className="space-y-4 p-5">
              <div className="flex items-start justify-between gap-3">
                <Skeleton className="h-5 w-44" />
                <Skeleton className="h-5 w-14 rounded" />
              </div>
              <div className="space-y-1.5">
                <Skeleton className="h-3 w-full" />
                <Skeleton className="h-3 w-2/3" />
              </div>
              <div className="grid grid-cols-2 gap-3 rounded-md border border-border bg-sand/60 p-3">
                <div className="space-y-2">
                  <Skeleton className="h-2.5 w-20" />
                  <Skeleton className="h-4 w-24" />
                </div>
                <div className="space-y-2 border-l border-border pl-3">
                  <Skeleton className="h-2.5 w-16" />
                  <Skeleton className="h-4 w-24" />
                </div>
              </div>
            </div>
            <div className="border-t border-border bg-sand/40 px-5 py-3.5">
              <Skeleton className="h-9 w-full rounded-lg" />
            </div>
          </div>
        ))}
      </div>
      <span className="sr-only">Loading registered stores...</span>
    </div>
  );
}

export function DetailsCardSkeleton({ withSecondaryCard = false, withAvatar = false }) {
  return (
    <div className="space-y-5" role="status" aria-label="Loading details">
      <div className="glass-light overflow-hidden rounded-xl">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-sand/60 px-6 py-4">
          <div className="flex items-center gap-3.5">
            {withAvatar && <Skeleton className="h-12 w-12 rounded-full" />}
            <div className="space-y-2">
              <Skeleton className="h-3 w-24" />
              <Skeleton className="h-5 w-48" />
            </div>
          </div>
          <Skeleton className="h-7 w-24 rounded-full" />
        </div>
        <div className="grid grid-cols-1 gap-5 p-6 sm:grid-cols-2">
          <div className="space-y-2">
            <Skeleton className="h-3 w-20" />
            <Skeleton className="h-4 w-44" />
          </div>
          <div className="space-y-2">
            <Skeleton className="h-3 w-24" />
            <Skeleton className="h-4 w-48" />
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Skeleton className="h-3 w-20" />
            <Skeleton className="h-4 w-80 max-w-full" />
          </div>
          <div className="space-y-2">
            <Skeleton className="h-3 w-28" />
            <Skeleton className="h-4 w-32" />
          </div>
        </div>
      </div>

      {withSecondaryCard && (
        <div className="glass-light overflow-hidden rounded-xl">
          <div className="border-b border-border bg-sand/60 px-6 py-4">
            <Skeleton className="h-4 w-48" />
          </div>
          <div className="grid grid-cols-1 gap-5 p-6 sm:grid-cols-3">
            {[1, 2, 3].map((idx) => (
              <div key={idx} className="space-y-2">
                <Skeleton className="h-3 w-24" />
                <Skeleton className="h-4 w-32" />
              </div>
            ))}
          </div>
        </div>
      )}
      <span className="sr-only">Loading details...</span>
    </div>
  );
}

export function FormSkeleton() {
  return (
    <div className="space-y-4" role="status" aria-label="Loading form">
      {[1, 2, 3, 4].map((idx) => (
        <div key={idx} className="space-y-2">
          <Skeleton className="h-3.5 w-28" />
          <Skeleton className={idx === 3 ? 'h-20 w-full rounded-md' : 'h-10 w-full rounded-md'} />
        </div>
      ))}
      <div className="flex justify-end gap-3 pt-2">
        <Skeleton className="h-9 w-20 rounded-lg" />
        <Skeleton className="h-9 w-32 rounded-lg" />
      </div>
      <span className="sr-only">Loading form...</span>
    </div>
  );
}

export function WorkspacePageSkeleton() {
  return (
    <div className="flex min-h-screen bg-canvas" role="status" aria-label="Restoring your session">
      <aside className="hidden w-64 shrink-0 border-r border-border bg-sand/90 p-5 lg:block">
        <div className="flex items-center gap-3 border-b border-border pb-4">
          <Skeleton className="h-9 w-9 rounded-xl" />
          <div className="space-y-1.5">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-2.5 w-28" />
          </div>
        </div>
        <div className="mt-6 space-y-2.5">
          <Skeleton className="h-3 w-24" />
          {[1, 2, 3, 4].map((idx) => (
            <Skeleton key={idx} className="h-10 w-full rounded-lg" />
          ))}
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-16 items-center justify-between border-b border-border bg-surface/85 px-4 sm:px-6 lg:px-8">
          <div className="space-y-1.5">
            <Skeleton className="h-2.5 w-28" />
            <Skeleton className="h-5 w-44" />
          </div>
          <div className="flex items-center gap-3">
            <div className="hidden space-y-1.5 sm:block">
              <Skeleton className="h-3.5 w-32" />
              <Skeleton className="h-3 w-40" />
            </div>
            <Skeleton className="h-9 w-9 rounded-full" />
            <Skeleton className="h-6 w-20 rounded-full" />
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <div className="mx-auto max-w-7xl">
            <AdminDashboardSkeleton />
          </div>
        </main>
      </div>
      <span className="sr-only">Restoring your session...</span>
    </div>
  );
}
