import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Store, Star } from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { DetailsCardSkeleton } from '../../components/common/Skeleton';
import ErrorState from '../../components/common/ErrorState';
import RoleBadge from '../../components/common/RoleBadge';
import RoleAvatar from '../../components/common/RoleAvatar';
import { adminService } from '../../services/endpoints';
import { extractApiError } from '../../services/api';
import { formatDateTime, formatRating } from '../../utils/validators';

export default function UserDetailsPage() {
  const { id } = useParams();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchUser = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await adminService.getUserDetails(id);
      setUser(res.data.user);
    } catch (err) {
      setError(extractApiError(err, 'Unable to load user details.').message);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchUser();
  }, [fetchUser]);

  return (
    <DashboardLayout title="User Details">
      <div className="mx-auto max-w-3xl space-y-5">
        <Link
          to="/admin/users"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Manage Users
        </Link>

        {loading ? (
          <DetailsCardSkeleton withSecondaryCard withAvatar />
        ) : error ? (
          <ErrorState message={error} onRetry={fetchUser} />
        ) : user ? (
          <div className="space-y-5">
            <div className="glass-light overflow-hidden rounded-xl">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-sand/60 px-6 py-4">
                <div className="flex items-center gap-3.5">
                  <RoleAvatar role={user.role} size="lg" />
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">
                      Account Profile
                    </p>
                    <h2 className="mt-0.5 text-lg font-bold text-navy">{user.name}</h2>
                  </div>
                </div>
                <RoleBadge role={user.role} />
              </div>

              <dl className="grid grid-cols-1 gap-5 p-6 sm:grid-cols-2">
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wider text-muted">
                    Full Name
                  </dt>
                  <dd className="mt-1 text-sm font-medium text-ink">{user.name}</dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wider text-muted">
                    Email Address
                  </dt>
                  <dd className="mt-1 text-sm text-ink">{user.email}</dd>
                </div>
                <div className="sm:col-span-2">
                  <dt className="text-xs font-semibold uppercase tracking-wider text-muted">
                    Address
                  </dt>
                  <dd className="mt-1 text-sm text-ink">{user.address}</dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wider text-muted">
                    Registered Date
                  </dt>
                  <dd className="mt-1 text-sm text-ink">{formatDateTime(user.createdAt)}</dd>
                </div>
              </dl>
            </div>

            {user.role === 'STORE_OWNER' && (
              <div className="glass-light overflow-hidden rounded-xl">
                <div className="flex items-center gap-2 border-b border-border bg-sand/60 px-6 py-4">
                  <Store className="h-4 w-4 text-primary" />
                  <h3 className="text-sm font-semibold uppercase tracking-wider text-navy">
                    Assigned Store Information
                  </h3>
                </div>

                {user.store ? (
                  <dl className="grid grid-cols-1 gap-5 p-6 sm:grid-cols-3">
                    <div>
                      <dt className="text-xs font-semibold uppercase tracking-wider text-muted">
                        Assigned Store Name
                      </dt>
                      <dd className="mt-1 text-sm font-semibold text-ink">{user.store.name}</dd>
                    </div>
                    <div>
                      <dt className="text-xs font-semibold uppercase tracking-wider text-muted">
                        Store Average Rating
                      </dt>
                      <dd className="tabular-nums mt-1 flex items-center gap-1.5 text-sm font-semibold text-ink">
                        <Star className="h-4 w-4 fill-star text-star" />
                        <span>{formatRating(user.store.averageRating)}</span>
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs font-semibold uppercase tracking-wider text-muted">
                        Total Ratings Received
                      </dt>
                      <dd className="tabular-nums mt-1 text-sm font-semibold text-ink">
                        {user.store.totalRatings}
                      </dd>
                    </div>
                  </dl>
                ) : (
                  <p className="p-6 text-sm text-muted">
                    This store owner has not been assigned to a store yet.{' '}
                    <Link to="/admin/stores/new" className="font-medium text-primary hover:underline">
                      Assign a store
                    </Link>
                  </p>
                )}
              </div>
            )}
          </div>
        ) : null}
      </div>
    </DashboardLayout>
  );
}
