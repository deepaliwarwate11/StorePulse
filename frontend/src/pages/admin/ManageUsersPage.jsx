import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { UserPlus, RotateCcw, Eye } from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import DataTable from '../../components/tables/DataTable';
import Input from '../../components/common/Input';
import Select from '../../components/common/Select';
import Button from '../../components/common/Button';
import RoleBadge from '../../components/common/RoleBadge';
import RoleAvatar from '../../components/common/RoleAvatar';
import { adminService } from '../../services/endpoints';
import { extractApiError } from '../../services/api';
import { useDebounce } from '../../hooks/useDebounce';

const INITIAL_FILTERS = {
  name: '',
  email: '',
  address: '',
  role: '',
};

export default function ManageUsersPage() {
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

  const fetchUsers = useCallback(async () => {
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
      if (filters.role) params.role = filters.role;

      const res = await adminService.listUsers(params);
      setRows(res.data.items);
      setPagination(res.data.pagination);
    } catch (err) {
      setError(extractApiError(err, 'Unable to load users.').message);
    } finally {
      setLoading(false);
    }
  }, [page, sortBy, sortOrder, debouncedName, debouncedEmail, debouncedAddress, filters.role]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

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
    {
      key: 'name',
      label: 'Name',
      sortable: true,
      render: (row) => (
        <div className="flex items-center gap-2.5">
          <RoleAvatar role={row.role} size="xs" />
          <span className="font-medium text-ink">{row.name}</span>
        </div>
      ),
    },
    { key: 'email', label: 'Email', sortable: true },
    {
      key: 'address',
      label: 'Address',
      sortable: true,
      render: (row) => <span className="line-clamp-2 max-w-xs text-muted">{row.address}</span>,
    },
    {
      key: 'role',
      label: 'Role',
      sortable: true,
      render: (row) => <RoleBadge role={row.role} />,
    },
    {
      key: 'actions',
      label: 'Action',
      sortable: false,
      render: (row) => (
        <Link
          to={`/admin/users/${row.id}`}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-primary hover:underline"
        >
          <Eye className="h-3.5 w-3.5" />
          View Details
        </Link>
      ),
    },
  ];

  const activeFilterCount =
    [filters.name, filters.email, filters.address, filters.role].filter((v) => v.trim()).length;

  return (
    <DashboardLayout title="Manage Users">
      <div className="space-y-5">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div className="flex items-center gap-2.5">
            <p className="text-sm text-muted">
              Search, filter, sort, and inspect all registered platform accounts.
            </p>
            {activeFilterCount > 0 && (
              <span className="rounded-full border border-rose-200 bg-rose-50 px-2.5 py-0.5 text-xs font-semibold text-primary">
                {activeFilterCount} active {activeFilterCount === 1 ? 'filter' : 'filters'}
              </span>
            )}
          </div>
          <Link to="/admin/users/new">
            <Button>
              <UserPlus className="h-4 w-4" />
              Add User
            </Button>
          </Link>
        </div>

        {/* Filter Controls */}
        <div className="glass-light rounded-xl p-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
            <Input
              name="filter-name"
              label="Filter by Name"
              placeholder="Search name..."
              value={filters.name}
              onChange={handleFilterChange('name')}
            />
            <Input
              name="filter-email"
              label="Filter by Email"
              placeholder="Search email..."
              value={filters.email}
              onChange={handleFilterChange('email')}
            />
            <Input
              name="filter-address"
              label="Filter by Address"
              placeholder="Search address..."
              value={filters.address}
              onChange={handleFilterChange('address')}
            />
            <Select
              name="filter-role"
              label="Filter by Role"
              value={filters.role}
              onChange={handleFilterChange('role')}
              placeholder="All Roles"
              options={[
                { value: 'ADMIN', label: 'Administrator' },
                { value: 'STORE_OWNER', label: 'Store Owner' },
                { value: 'USER', label: 'Normal User' },
              ]}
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
          onRetry={fetchUsers}
          sortBy={sortBy}
          sortOrder={sortOrder}
          onSort={handleSort}
          pagination={pagination}
          onPageChange={setPage}
          emptyTitle="No matching users found"
          emptyDescription="No user accounts match the active filters."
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
