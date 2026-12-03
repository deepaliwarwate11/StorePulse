import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PlusSquare, RotateCcw, Eye, Star } from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import DataTable from '../../components/tables/DataTable';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import { adminService } from '../../services/endpoints';
import { extractApiError } from '../../services/api';
import { useDebounce } from '../../hooks/useDebounce';
import { formatRating } from '../../utils/validators';

const INITIAL_FILTERS = {
  name: '',
  email: '',
  address: '',
  owner: '',
};

export default function ManageStoresPage() {
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [page, setPage] = useState(1);
  const [sortBy, setSortBy] = useState('created_at');
  const [sortOrder, setSortOrder] = useState('desc');

  const [rows, setRows] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const debouncedName = useDebounce(filters.name, 300);
  const debouncedEmail = useDebounce(filters.email, 300);
  const debouncedAddress = useDebounce(filters.address, 300);
  const debouncedOwner = useDebounce(filters.owner, 300);

  const fetchStores = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = {
        page,
        limit: 10,
        sortBy,
        sortOrder,
      };
      if (debouncedName.trim()) params.name = debouncedName.trim();
      if (debouncedEmail.trim()) params.email = debouncedEmail.trim();
      if (debouncedAddress.trim()) params.address = debouncedAddress.trim();
      if (debouncedOwner.trim()) params.owner = debouncedOwner.trim();

      const res = await adminService.listStores(params);
      setRows(res.data.items);
      setPagination(res.data.pagination);
    } catch (err) {
      setError(extractApiError(err, 'Unable to load stores.').message);
    } finally {
      setLoading(false);
    }
  }, [page, sortBy, sortOrder, debouncedName, debouncedEmail, debouncedAddress, debouncedOwner]);

  useEffect(() => {
    fetchStores();
  }, [fetchStores]);

  const handleFilterChange = (field) => (e) => {
    setFilters((prev) => ({ ...prev, [field]: e.target.value }));
    setPage(1);
  };

  const handleSort = (columnKey) => {
    if (sortBy === columnKey) {
      setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(columnKey);
      setSortOrder('asc');
    }
    setPage(1);
  };

  const handleReset = () => {
    setFilters(INITIAL_FILTERS);
    setSortBy('created_at');
    setSortOrder('desc');
    setPage(1);
  };

  const columns = [
    { key: 'name', label: 'Store Name', sortable: true },
    { key: 'email', label: 'Email', sortable: true },
    {
      key: 'address',
      label: 'Address',
      sortable: true,
      render: (row) => <span className="line-clamp-2 max-w-xs text-muted">{row.address}</span>,
    },
    {
      key: 'average_rating',
      label: 'Overall Rating',
      sortable: true,
      sortKey: 'average_rating',
      render: (row) =>
        row.averageRating === null ? (
          <span className="text-xs italic text-muted">Not rated yet</span>
        ) : (
          <span className="inline-flex items-center gap-1 font-semibold text-ink">
            <Star className="h-4 w-4 fill-star text-star" />
            {formatRating(row.averageRating)}
            <span className="text-xs font-normal text-muted">({row.totalRatings})</span>
          </span>
        ),
    },
    {
      key: 'owner_name',
      label: 'Assigned Store Owner',
      sortable: true,
      sortKey: 'owner_name',
      render: (row) => (
        <div>
          <p className="font-medium text-ink">{row.ownerName}</p>
          <p className="text-xs text-muted">{row.ownerEmail}</p>
        </div>
      ),
    },
    {
      key: 'actions',
      label: 'Action',
      sortable: false,
      render: (row) => (
        <Link
          to={`/admin/stores/${row.id}`}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-primary hover:underline"
        >
          <Eye className="h-3.5 w-3.5" />
          View Details
        </Link>
      ),
    },
  ];

  const activeFilterCount =
    [filters.name, filters.email, filters.address, filters.owner].filter((v) => v.trim()).length;

  return (
    <DashboardLayout title="Manage Stores">
      <div className="space-y-5">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div className="flex items-center gap-2.5">
            <p className="text-sm text-muted">
              Search, sort, and review registered stores and their assigned owners.
            </p>
            {activeFilterCount > 0 && (
              <span className="rounded-full border border-rose-200 bg-rose-50 px-2.5 py-0.5 text-xs font-semibold text-primary">
                {activeFilterCount} active {activeFilterCount === 1 ? 'filter' : 'filters'}
              </span>
            )}
          </div>
          <Link to="/admin/stores/new">
            <Button>
              <PlusSquare className="h-4 w-4" />
              Add Store
            </Button>
          </Link>
        </div>

        <div className="glass-light rounded-xl p-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
            <Input
              name="filter-store-name"
              label="Filter by Store Name"
              placeholder="Search store name..."
              value={filters.name}
              onChange={handleFilterChange('name')}
            />
            <Input
              name="filter-store-email"
              label="Filter by Store Email"
              placeholder="Search store email..."
              value={filters.email}
              onChange={handleFilterChange('email')}
            />
            <Input
              name="filter-store-address"
              label="Filter by Address"
              placeholder="Search address..."
              value={filters.address}
              onChange={handleFilterChange('address')}
            />
            <Input
              name="filter-store-owner"
              label="Filter by Owner"
              placeholder="Search owner name/email..."
              value={filters.owner}
              onChange={handleFilterChange('owner')}
            />
            <div className="flex items-end">
              <Button variant="secondary" onClick={handleReset} className="w-full">
                <RotateCcw className="h-4 w-4" />
                Reset Filters
              </Button>
            </div>
          </div>
        </div>

        <DataTable
          columns={columns}
          rows={rows}
          loading={loading}
          error={error}
          onRetry={fetchStores}
          sortBy={sortBy}
          sortOrder={sortOrder}
          onSort={handleSort}
          pagination={pagination}
          onPageChange={setPage}
          emptyTitle="No matching stores found"
          emptyDescription="No registered stores match your current search filters."
          emptyAction={
            <Button variant="secondary" size="sm" onClick={handleReset}>
              Reset Filters
            </Button>
          }
        />
      </div>
    </DashboardLayout>
  );
}
