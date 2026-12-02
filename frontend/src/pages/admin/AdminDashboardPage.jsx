import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Users, Store, Star, UserPlus, PlusSquare, ArrowRight } from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import StatCard from '../../components/common/StatCard';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorState from '../../components/common/ErrorState';
import { adminService } from '../../services/endpoints';
import { extractApiError } from '../../services/api';

export default function AdminDashboardPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadStats = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await adminService.getDashboard();
      setStats(res.data);
    } catch (err) {
      setError(extractApiError(err, 'Failed to load dashboard statistics.').message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  return (
    <DashboardLayout title="Administrator Dashboard">
      {loading ? (
        <LoadingSpinner label="Loading platform statistics..." />
      ) : error ? (
        <ErrorState message={error} onRetry={loadStats} />
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <StatCard
              title="Total Registered Users"
              value={stats?.totalUsers ?? 0}
              icon={Users}
              subtitle="Includes Administrators, Store Owners & Users"
            />
            <StatCard
              title="Total Registered Stores"
              value={stats?.totalStores ?? 0}
              icon={Store}
              subtitle="Active stores managed on StorePulse"
            />
            <StatCard
              title="Total Submitted Ratings"
              value={stats?.totalRatings ?? 0}
              icon={Star}
              subtitle="Unique user-to-store rating records"
            />
          </div>

          <section className="rounded-lg border border-border bg-white p-6 shadow-sm">
            <h2 className="text-base font-semibold text-navy">Quick Management Actions</h2>
            <p className="mt-1 text-sm text-muted">
              Manage user accounts, assign store owners, and monitor registered stores.
            </p>

            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <Link
                to="/admin/users"
                className="flex items-center justify-between rounded-md border border-border p-4 transition-colors hover:border-primary hover:bg-slate-50"
              >
                <div className="flex items-center gap-3">
                  <Users className="h-5 w-5 text-primary" />
                  <div>
                    <p className="text-sm font-semibold text-ink">Manage Users</p>
                    <p className="text-xs text-muted">Filter &amp; inspect users</p>
                  </div>
                </div>
                <ArrowRight className="h-4 w-4 text-muted" />
              </Link>

              <Link
                to="/admin/users/new"
                className="flex items-center justify-between rounded-md border border-border p-4 transition-colors hover:border-primary hover:bg-slate-50"
              >
                <div className="flex items-center gap-3">
                  <UserPlus className="h-5 w-5 text-primary" />
                  <div>
                    <p className="text-sm font-semibold text-ink">Add User</p>
                    <p className="text-xs text-muted">Create any role account</p>
                  </div>
                </div>
                <ArrowRight className="h-4 w-4 text-muted" />
              </Link>

              <Link
                to="/admin/stores"
                className="flex items-center justify-between rounded-md border border-border p-4 transition-colors hover:border-primary hover:bg-slate-50"
              >
                <div className="flex items-center gap-3">
                  <Store className="h-5 w-5 text-primary" />
                  <div>
                    <p className="text-sm font-semibold text-ink">Manage Stores</p>
                    <p className="text-xs text-muted">Search &amp; view ratings</p>
                  </div>
                </div>
                <ArrowRight className="h-4 w-4 text-muted" />
              </Link>

              <Link
                to="/admin/stores/new"
                className="flex items-center justify-between rounded-md border border-border p-4 transition-colors hover:border-primary hover:bg-slate-50"
              >
                <div className="flex items-center gap-3">
                  <PlusSquare className="h-5 w-5 text-primary" />
                  <div>
                    <p className="text-sm font-semibold text-ink">Add Store</p>
                    <p className="text-xs text-muted">Register &amp; assign owner</p>
                  </div>
                </div>
                <ArrowRight className="h-4 w-4 text-muted" />
              </Link>
            </div>
          </section>
        </div>
      )}
    </DashboardLayout>
  );
}
