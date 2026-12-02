import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Store, Star } from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorState from '../../components/common/ErrorState';
import RoleBadge from '../../components/common/RoleBadge';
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
          <LoadingSpinner label="Loading user details..." />
        ) : error ? (
          <ErrorState message={error} onRetry={fetchUser} />
        ) : user ? (
          <div className="space-y-5">
            <div className="rounded-lg border border-border bg-white p-6 shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border pb-4">
                <div>
                  <h2 className="text-lg font-bold text-navy">{user.name}</h2>
                  <p className="text-sm text-muted">{user.email}</p>
                </div>
                <RoleBadge role={user.role} />
              </div>

              <dl className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wider text-muted">
                    Full Name
                  </dt>
                  <dd className="mt-1 text-sm text-ink">{user.name}</dd>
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
              <div className="rounded-lg border border-border bg-white p-6 shadow-sm">
                <div className="flex items-center gap-2 border-b border-border pb-3">
                  <Store className="h-5 w-5 text-primary" />
                  <h3 className="text-base font-semibold text-navy">Assigned Store Information</h3>
                </div>

                {user.store ? (
                  <dl className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <div>
                      <dt className="text-xs font-semibold uppercase tracking-wider text-muted">
                        Assigned Store Name
                      </dt>
                      <dd className="mt-1 text-sm font-medium text-ink">{user.store.name}</dd>
                    </div>
                    <div>
                      <dt className="text-xs font-semibold uppercase tracking-wider text-muted">
                        Store Average Rating
                      </dt>
                      <dd className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-ink">
                        <Star className="h-4 w-4 fill-star text-star" />
                        <span>{formatRating(user.store.averageRating)}</span>
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs font-semibold uppercase tracking-wider text-muted">
                        Total Ratings Received
                      </dt>
                      <dd className="mt-1 text-sm font-semibold text-ink">
                        {user.store.totalRatings}
                      </dd>
                    </div>
                  </dl>
                ) : (
                  <p className="mt-4 text-sm text-muted">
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
