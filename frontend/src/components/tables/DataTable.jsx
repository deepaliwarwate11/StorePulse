import LoadingSpinner from '../common/LoadingSpinner';
import EmptyState from '../common/EmptyState';
import ErrorState from '../common/ErrorState';
import SortableHeader from './SortableHeader';
import Pagination from './Pagination';

export default function DataTable({
  columns,
  rows,
  loading,
  error,
  onRetry,
  sortBy,
  sortOrder,
  onSort,
  pagination,
  onPageChange,
  emptyTitle = 'No matching records found',
  emptyDescription = 'Try adjusting your search or filter criteria.',
  emptyAction,
}) {
  if (loading) {
    return (
      <div className="rounded-lg border border-border bg-white">
        <LoadingSpinner label="Loading table data..." />
      </div>
    );
  }

  if (error) {
    return <ErrorState message={error} onRetry={onRetry} />;
  }

  if (!rows || rows.length === 0) {
    return (
      <EmptyState title={emptyTitle} description={emptyDescription} action={emptyAction} />
    );
  }

  return (
    <div className="overflow-hidden rounded-lg border border-border bg-white shadow-sm">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-border text-left text-sm">
          <thead className="bg-slate-50">
            <tr>
              {columns.map((col) => (
                <th key={col.key} scope="col" className="whitespace-nowrap px-4 py-3">
                  {col.sortable ? (
                    <SortableHeader
                      label={col.label}
                      sortKey={col.sortKey || col.key}
                      currentSortBy={sortBy}
                      currentSortOrder={sortOrder}
                      onSort={onSort}
                    />
                  ) : (
                    <span className="text-xs font-semibold uppercase tracking-wider text-muted">
                      {col.label}
                    </span>
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border bg-white">
            {rows.map((row, index) => (
              <tr key={row.id || index} className="hover:bg-slate-50/70">
                {columns.map((col) => (
                  <td key={col.key} className="px-4 py-3 text-ink align-top">
                    {col.render ? col.render(row) : row[col.key]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {pagination && (
        <Pagination
          page={pagination.page}
          totalPages={pagination.totalPages}
          totalRecords={pagination.totalRecords}
          limit={pagination.limit}
          onPageChange={onPageChange}
        />
      )}
    </div>
  );
}
