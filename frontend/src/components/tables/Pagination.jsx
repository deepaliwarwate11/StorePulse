import { ChevronLeft, ChevronRight } from 'lucide-react';
import Button from '../common/Button';

export default function Pagination({ page, totalPages, totalRecords, limit, onPageChange }) {
  if (!totalRecords || totalRecords === 0) return null;

  const start = (page - 1) * limit + 1;
  const end = Math.min(page * limit, totalRecords);

  return (
    <div className="flex flex-col items-center justify-between gap-3 border-t border-border bg-sand/50 px-5 py-3 sm:flex-row">
      <p className="tabular-nums text-xs text-muted">
        Showing <span className="font-semibold text-ink">{start}</span> to{' '}
        <span className="font-semibold text-ink">{end}</span> of{' '}
        <span className="font-semibold text-ink">{totalRecords}</span> results
      </p>
      <div className="flex items-center gap-2">
        <Button
          variant="secondary"
          size="sm"
          onClick={() => onPageChange(page - 1)}
          disabled={page <= 1}
          aria-label="Previous page"
        >
          <ChevronLeft className="h-4 w-4" />
          Previous
        </Button>
        <span className="tabular-nums px-2.5 text-xs font-medium text-ink">
          Page {page} of {totalPages}
        </span>
        <Button
          variant="secondary"
          size="sm"
          onClick={() => onPageChange(page + 1)}
          disabled={page >= totalPages}
          aria-label="Next page"
        >
          Next
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
