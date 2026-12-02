import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Star } from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorState from '../../components/common/ErrorState';
import { adminService } from '../../services/endpoints';
import { extractApiError } from '../../services/api';
import { formatDateTime, formatRating } from '../../utils/validators';

export default function StoreDetailsPage() {
  const { id } = useParams();
  const [store, setStore] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchStore = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await adminService.getStoreDetails(id);
      setStore(res.data.store);
    } catch (err) {
      setError(extractApiError(err, 'Unable to load store details.').message);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchStore();
  }, [fetchStore]);

  return (
    <DashboardLayout title="Store Details">
      <div className="mx-auto max-w-3xl space-y-5">
        <Link
          to="/admin/stores"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Manage Stores
        </Link>

        {loading ? (
          <LoadingSpinner label="Loading store details..." />
        ) : error ? (
          <ErrorState message={error} onRetry={fetchStore} />
        ) : store ? (
          <div className="rounded-lg border border-border bg-white p-6 shadow-sm">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border pb-4">
              <div>
                <h2 className="text-lg font-bold text-navy">{store.name}</h2>
                <p className="text-sm text-muted">{store.email}</p>
              </div>
              <div className="flex items-center gap-2 rounded-md border border-border bg-slate-50 px-3 py-1.5">
                <Star className="h-4 w-4 fill-star text-star" />
                <span className="text-sm font-semibold text-navy">
                  {formatRating(store.averageRating)}
                </span>
                <span className="text-xs text-muted">({store.totalRatings} ratings)</span>
              </div>
            </div>

            <dl className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <dt className="text-xs font-semibold uppercase tracking-wider text-muted">
                  Store Address
                </dt>
                <dd className="mt-1 text-sm text-ink">{store.address}</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wider text-muted">
                  Assigned Store Owner
                </dt>
                <dd className="mt-1 text-sm font-medium text-ink">
                  <Link
                    to={`/admin/users/${store.ownerId}`}
                    className="text-primary hover:underline"
                  >
                    {store.ownerName}
                  </Link>
                </dd>
                <dd className="text-xs text-muted">{store.ownerEmail}</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wider text-muted">
                  Registered Date
                </dt>
                <dd className="mt-1 text-sm text-ink">{formatDateTime(store.createdAt)}</dd>
              </div>
            </dl>
          </div>
        ) : null}
      </div>
    </DashboardLayout>
  );
}
