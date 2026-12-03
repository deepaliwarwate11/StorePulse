import { useCallback, useEffect, useState } from 'react';
import { Store, RotateCcw } from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import DataTable from '../../components/tables/DataTable';
import SearchBar from '../../components/tables/SearchBar';
import Button from '../../components/common/Button';
import EmptyState from '../../components/common/EmptyState';
import StarRating from '../../components/ratings/StarRating';
import RoleAvatar from '../../components/common/RoleAvatar';
import { ownerService } from '../../services/endpoints';
import { extractApiError } from '../../services/api';
import { useDebounce } from '../../hooks/useDebounce';
import { formatDateTime } from '../../utils/validators';

export default function CustomerRatingsPage() {
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('updated_at');
  const [sortOrder, setSortOrder] = useState('desc');
  const [page, setPage] = useState(1);

  const [hasStore, setHasStore] = useState(true);
  const [storeName, setStoreName] = useState('');
  const [rows, setRows] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const debouncedSearch = useDebounce(search, 300);

  const fetchRatings = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = { page, limit: 10, sortBy, sortOrder };
      if (debouncedSearch.trim()) params.search = debouncedSearch.trim();
      const res = await ownerService.getRatings(params);
      setHasStore(res.data.hasStore);
      setStoreName(res.data.store?.name || '');
      setRows(res.data.items);
      setPagination(res.data.pagination);
    } catch (err) {
      setError(extractApiError(err, 'Unable to load customer ratings.').message);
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

  const columns = [
    {
      key: 'customerName',
      label: 'Customer Name',
      sortable: true,
      sortKey: 'customer_name',
      render: (row) => (
        <div className="flex items-center gap-2.5">
          <RoleAvatar role="USER" size="xs" />
          <span className="font-medium text-ink">{row.customerName}</span>
        </div>
      ),
    },
    {
      key: 'rating',
      label: 'Submitted Rating',
      sortable: true,
      sortKey: 'rating',
      render: (row) => (
        <div className="flex items-center gap-2">
          <StarRating value={row.rating} size="sm" />
          <span className="text-xs font-semibold text-ink">{row.rating}/5</span>
        </div>
      ),
    },
    {
      key: 'createdAt',
      label: 'Date of Rating',
      sortable: true,
      sortKey: 'created_at',
      render: (row) => formatDateTime(row.createdAt),
    },
    {
      key: 'updatedAt',
      label: 'Last Updated Date',
      sortable: true,
      sortKey: 'updated_at',
      render: (row) => formatDateTime(row.updatedAt),
    },
  ];

  return (
    <DashboardLayout title="Customer Ratings">
      {!loading && !error && !hasStore ? (
        <EmptyState
          icon={Store}
          title="No store assigned yet"
          description="You do not have an assigned store yet. Once an administrator assigns a store to your account, customer ratings will appear here."
        />
      ) : (
        <div className="space-y-5">
          <div className="glass-light flex flex-col justify-between gap-3 rounded-xl p-4 sm:flex-row sm:items-center">
            <div>
              {storeName && (
                <p className="text-sm text-muted">
                  Ratings submitted for <span className="font-semibold text-ink">{storeName}</span>
                </p>
              )}
            </div>
            <div className="flex w-full max-w-md items-center gap-2">
              <SearchBar
                id="owner-ratings-search"
                value={search}
                onChange={(val) => {
                  setSearch(val);
                  setPage(1);
                }}
                placeholder="Search by customer name..."
              />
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
                  Reset
                </Button>
              )}
            </div>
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
            emptyTitle="No customer ratings yet"
            emptyDescription={
              search
                ? 'No customers matched your search query.'
                : 'No customers have submitted a rating for your store yet.'
            }
          />
        </div>
      )}
    </DashboardLayout>
  );
}
