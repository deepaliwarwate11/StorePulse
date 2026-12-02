import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Store, Star, Users, Mail, MapPin, ArrowRight } from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import StatCard from '../../components/common/StatCard';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import ErrorState from '../../components/common/ErrorState';
import Button from '../../components/common/Button';
import { ownerService } from '../../services/endpoints';
import { extractApiError } from '../../services/api';
import { formatRating } from '../../utils/validators';

export default function OwnerDashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchDashboard = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await ownerService.getDashboard();
      setData(res.data);
    } catch (err) {
      setError(extractApiError(err, 'Unable to load store owner dashboard.').message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  return (
    <DashboardLayout title="Store Owner Dashboard">
      {loading ? (
        <LoadingSpinner label="Loading your store overview..." />
      ) : error ? (
        <ErrorState message={error} onRetry={fetchDashboard} />
      ) : !data?.hasStore ? (
        <EmptyState
          icon={Store}
          title="No store assigned yet"
          description="Your Store Owner account does not have an assigned store yet. Please contact a System Administrator to assign your store."
        />
      ) : (
        <div className="space-y-6">
          <div className="rounded-lg border border-border bg-white p-6 shadow-sm">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-primary">
                  Assigned Store
                </p>
                <h2 className="mt-1 text-xl font-bold text-navy">{data.store.name}</h2>
                <div className="mt-3 space-y-1.5 text-sm text-muted">
                  <p className="flex items-center gap-2">
                    <Mail className="h-4 w-4 text-slate-400" />
                    <span>{data.store.email}</span>
                  </p>
                  <p className="flex items-start gap-2">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                    <span>{data.store.address}</span>
                  </p>
                </div>
              </div>

              <Link to="/owner/ratings">
                <Button variant="secondary">
                  View Customer Ratings
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <StatCard
              title="Average Store Rating"
              value={formatRating(data.store.averageRating)}
              icon={Star}
              subtitle={
                data.store.averageRating === null
                  ? 'Your store has not received ratings yet'
                  : 'Calculated dynamically out of 5.00 stars'
              }
            />
            <StatCard
              title="Total Ratings Received"
              value={data.store.totalRatings}
              icon={Users}
              subtitle="Unique customer ratings submitted for your store"
            />
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
