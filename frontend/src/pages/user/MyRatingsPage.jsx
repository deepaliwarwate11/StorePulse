import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Star, RotateCcw } from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import DataTable from '../../components/tables/DataTable';
import SearchBar from '../../components/tables/SearchBar';
import Button from '../../components/common/Button';
import StarRating from '../../components/ratings/StarRating';
import RatingModal from '../../components/ratings/RatingModal';
import { storeService } from '../../services/endpoints';
import { extractApiError } from '../../services/api';
import { useDebounce } from '../../hooks/useDebounce';
import { useToast } from '../../context/ToastContext';
import { formatRating } from '../../utils/validators';

export default function MyRatingsPage() {
  const { showToast } = useToast();

  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('updated_at');
  const [sortOrder, setSortOrder] = useState('desc');
  const [page, setPage] = useState(1);

  const [rows, setRows] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [activeStore, setActiveStore] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const debouncedSearch = useDebounce(search, 300);

  const fetchRatings = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = { page, limit: 10, sortBy, sortOrder };
      if (debouncedSearch.trim()) params.search = debouncedSearch.trim();
      const res = await storeService.getMyRatings(params);
      setRows(res.data.items);
      setPagination(res.data.pagination);
    } catch (err) {
      setError(extractApiError(err, 'Unable to load your submitted ratings.').message);
    } finally {
      setLoading(false);
    }
  }, [page, sortBy, sortOrder, debouncedSearch]);

  useEffect(() => {
    fetchRatings();
  }, [fetchRatings]);

  const handleSort = (columnKey) => {
    if (sortBy === columnKey) {
      setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(columnKey);
      setSortOrder('asc');
    }
    setPage(1);
  };

  const handleUpdateRating = async (store, newRating) => {
    setSubmitting(true);
    try {
      const res = await storeService.updateRating(store.id, newRating);
      const updated = res.data.store;
      setRows((prev) =>
        prev.map((row) =>
          row.storeId === updated.id
            ? {
                ...row,
                userRating: updated.userRating,
                averageRating: updated.averageRating,
                totalRatings: updated.totalRatings,
              }
            : row
        )
      );
      setActiveStore(null);
      showToast('Your rating has been updated.', 'success');
    } catch (err) {
      showToast(extractApiError(err, 'Unable to update rating.').message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const columns = [
    { key: 'storeName', label: 'Store Name', sortable: true, sortKey: 'store_name' },
    {
      key: 'storeAddress',
      label: 'Store Address',
      sortable: false,
      render: (row) => <span className="line-clamp-2 max-w-xs text-muted">{row.storeAddress}</span>,
    },
    {
      key: 'userRating',
      label: 'Submitted Rating',
      sortable: true,
      sortKey: 'rating',
      render: (row) => (
        <div className="flex items-center gap-2">
          <StarRating value={row.userRating} size="sm" />
          <span className="text-xs font-semibold text-ink">{row.userRating}/5</span>
        </div>
      ),
    },
    {
      key: 'averageRating',
      label: 'Overall Store Rating',
      sortable: true,
      sortKey: 'average_rating',
      render: (row) => (
        <span className="inline-flex items-center gap-1 font-semibold text-ink">
          <Star className="h-4 w-4 fill-star text-star" />
          {formatRating(row.averageRating)}
          <span className="text-xs font-normal text-muted">({row.totalRatings})</span>
        </span>
      ),
    },
    {
      key: 'actions',
      label: 'Action',
      sortable: false,
      render: (row) => (
        <Button
          variant="secondary"
          size="sm"
          onClick={() =>
            setActiveStore({
              id: row.storeId,
              name: row.storeName,
              userRating: row.userRating,
            })
          }
        >
          Modify Rating
        </Button>
      ),
    },
  ];

  return (
    <DashboardLayout title="My Ratings">
      <div className="space-y-5">
        <div className="glass-light flex flex-col justify-between gap-3 rounded-xl p-4 sm:flex-row sm:items-center">
          <div className="w-full max-w-sm">
            <SearchBar
              id="my-ratings-search"
              value={search}
              onChange={(val) => {
                setSearch(val);
                setPage(1);
              }}
              placeholder="Search rated stores by name or address..."
            />
          </div>
          {search && (
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                setSearch('');
                setPage(1);
              }}
            >
              <RotateCcw className="h-4 w-4" />
              Reset Search
            </Button>
          )}
        </div>

        <DataTable
          columns={columns}
          rows={rows}
          loading={loading}
          error={error}
          onRetry={fetchRatings}
          sortBy={sortBy}
          sortOrder={sortOrder}
          onSort={handleSort}
          pagination={pagination}
          onPageChange={setPage}
          emptyTitle="No submitted ratings yet"
          emptyDescription="You have not submitted any store ratings yet."
          emptyAction={
            <Link to="/user/stores">
              <Button size="sm">Explore Stores</Button>
            </Link>
          }
        />
      </div>

      <RatingModal
        store={activeStore}
        isOpen={Boolean(activeStore)}
        onClose={() => setActiveStore(null)}
        onSubmit={handleUpdateRating}
        submitting={submitting}
      />
    </DashboardLayout>
  );
}
