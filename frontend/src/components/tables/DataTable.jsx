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
      <div className="glass-light rounded-xl">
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
    <div className="glass-light overflow-hidden rounded-xl">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-border/80 text-left text-sm">
          <thead className="border-b border-border/80 bg-sand/70">
            <tr>
              {columns.map((col) => (
                <th key={col.key} scope="col" className="whitespace-nowrap px-5 py-3.5">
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
          <tbody className="divide-y divide-border/70 bg-surface/85">
            {rows.map((row, index) => (
              <tr
                key={row.id || index}
                className="transition-all duration-150 hover:bg-sand/55 hover:shadow-[inset_3px_0_0_#7C1D36]"
              >
                {columns.map((col) => (
                  <td key={col.key} className="px-5 py-3.5 align-middle text-ink">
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
