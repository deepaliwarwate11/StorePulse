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
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
            <StatCard
              title="Total Registered Users"
              value={stats?.totalUsers ?? 0}
              icon={Users}
              subtitle="Administrators, Store Owners & Normal Users"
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

          <section className="glass-light overflow-hidden rounded-xl">
            <div className="border-b border-border/80 bg-sand/60 px-6 py-4">
              <h2 className="text-base font-semibold text-navy">Quick Management Actions</h2>
              <p className="mt-0.5 text-sm text-muted">
                Provision accounts, assign store owners, and oversee registered stores.
              </p>
            </div>

            <div className="grid grid-cols-1 divide-y divide-border sm:grid-cols-2 sm:divide-x sm:divide-y-0 lg:grid-cols-4">
              <Link
                to="/admin/users"
                className="group flex items-center justify-between p-5 transition-all duration-200 hover:bg-sand/65"
              >
                <div className="flex items-center gap-3.5">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-border bg-sand/80 text-primary transition-all duration-200 group-hover:border-primary group-hover:bg-primary group-hover:text-white">
                    <Users className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-ink group-hover:text-navy">
                      Manage Users
                    </p>
                    <p className="text-xs text-muted">Filter &amp; inspect accounts</p>
                  </div>
                </div>
                <ArrowRight className="h-4 w-4 text-muted transition-transform duration-200 group-hover:translate-x-1 group-hover:text-primary" />
              </Link>

              <Link
                to="/admin/users/new"
                className="group flex items-center justify-between p-5 transition-all duration-200 hover:bg-sand/65"
              >
                <div className="flex items-center gap-3.5">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-border bg-sand/80 text-primary transition-all duration-200 group-hover:border-primary group-hover:bg-primary group-hover:text-white">
                    <UserPlus className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-ink group-hover:text-navy">Add User</p>
                    <p className="text-xs text-muted">Create any role account</p>
                  </div>
                </div>
                <ArrowRight className="h-4 w-4 text-muted transition-transform duration-200 group-hover:translate-x-1 group-hover:text-primary" />
              </Link>

              <Link
                to="/admin/stores"
                className="group flex items-center justify-between p-5 transition-all duration-200 hover:bg-sand/65"
              >
                <div className="flex items-center gap-3.5">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-border bg-sand/80 text-primary transition-all duration-200 group-hover:border-primary group-hover:bg-primary group-hover:text-white">
                    <Store className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-ink group-hover:text-navy">
                      Manage Stores
                    </p>
                    <p className="text-xs text-muted">Search &amp; review ratings</p>
                  </div>
                </div>
                <ArrowRight className="h-4 w-4 text-muted transition-transform duration-200 group-hover:translate-x-1 group-hover:text-primary" />
              </Link>

              <Link
                to="/admin/stores/new"
                className="group flex items-center justify-between p-5 transition-all duration-200 hover:bg-sand/65"
              >
                <div className="flex items-center gap-3.5">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-border bg-sand/80 text-primary transition-all duration-200 group-hover:border-primary group-hover:bg-primary group-hover:text-white">
                    <PlusSquare className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-ink group-hover:text-navy">
                      Add Store
                    </p>
                    <p className="text-xs text-muted">Register &amp; assign owner</p>
                  </div>
                </div>
                <ArrowRight className="h-4 w-4 text-muted transition-transform duration-200 group-hover:translate-x-1 group-hover:text-primary" />
              </Link>
            </div>
          </section>
        </div>
      )}
    </DashboardLayout>
  );
}
