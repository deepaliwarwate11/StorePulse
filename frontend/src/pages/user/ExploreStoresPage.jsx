import { useCallback, useEffect, useState } from 'react';
import { MapPin, RotateCcw, Star } from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import Input from '../../components/common/Input';
import Select from '../../components/common/Select';
import Button from '../../components/common/Button';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import ErrorState from '../../components/common/ErrorState';
import Pagination from '../../components/tables/Pagination';
import StarRating from '../../components/ratings/StarRating';
import RatingModal from '../../components/ratings/RatingModal';
import { storeService } from '../../services/endpoints';
import { extractApiError } from '../../services/api';
import { useDebounce } from '../../hooks/useDebounce';
import { useToast } from '../../context/ToastContext';
import { formatRating } from '../../utils/validators';

export default function ExploreStoresPage() {
  const { showToast } = useToast();

  const [nameFilter, setNameFilter] = useState('');
  const [addressFilter, setAddressFilter] = useState('');
  const [sortBy, setSortBy] = useState('name');
  const [sortOrder, setSortOrder] = useState('asc');
  const [page, setPage] = useState(1);

  const [stores, setStores] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [activeStore, setActiveStore] = useState(null);
  const [submittingRating, setSubmittingRating] = useState(false);

  const debouncedName = useDebounce(nameFilter, 300);
  const debouncedAddress = useDebounce(addressFilter, 300);

  const fetchStores = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = { page, limit: 9, sortBy, sortOrder };
      if (debouncedName.trim()) params.name = debouncedName.trim();
      if (debouncedAddress.trim()) params.address = debouncedAddress.trim();

      const res = await storeService.listStores(params);
      setStores(res.data.items);
      setPagination(res.data.pagination);
    } catch (err) {
      setError(extractApiError(err, 'Unable to load stores.').message);
    } finally {
      setLoading(false);
    }
  }, [page, sortBy, sortOrder, debouncedName, debouncedAddress]);

  useEffect(() => {
    fetchStores();
  }, [fetchStores]);

  const handleReset = () => {
    setNameFilter('');
    setAddressFilter('');
    setSortBy('name');
    setSortOrder('asc');
    setPage(1);
  };

  const handleRatingSubmit = async (store, rating) => {
    setSubmittingRating(true);
    try {
      const isModify = Boolean(store.userRating);
      const res = isModify
        ? await storeService.updateRating(store.id, rating)
        : await storeService.submitRating(store.id, rating);

      const updatedStore = res.data.store;
      setStores((prev) => prev.map((s) => (s.id === updatedStore.id ? updatedStore : s)));
      setActiveStore(null);
      showToast(
        isModify ? 'Your rating has been updated.' : 'Thank you! Your rating has been submitted.',
        'success'
      );
    } catch (err) {
      showToast(extractApiError(err, 'Unable to save rating.').message, 'error');
    } finally {
      setSubmittingRating(false);
    }
  };

  return (
    <DashboardLayout title="Explore Stores">
      <div className="space-y-6">
        {/* Search & Sort Controls */}
        <div className="rounded-lg border border-border bg-white p-4 shadow-sm">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
            <Input
              name="search-store-name"
              label="Search by Store Name"
              placeholder="Enter store name..."
              value={nameFilter}
              onChange={(e) => {
                setNameFilter(e.target.value);
                setPage(1);
              }}
            />
            <Input
              name="search-store-address"
              label="Search by Address"
              placeholder="Enter city, street, or ZIP..."
              value={addressFilter}
              onChange={(e) => {
                setAddressFilter(e.target.value);
                setPage(1);
              }}
            />
            <Select
              name="sort-by"
              label="Sort By"
              value={sortBy}
              onChange={(e) => {
                setSortBy(e.target.value);
                setPage(1);
              }}
              options={[
                { value: 'name', label: 'Store Name' },
                { value: 'average_rating', label: 'Overall Rating' },
              ]}
            />
            <Select
              name="sort-order"
              label="Order"
              value={sortOrder}
              onChange={(e) => {
                setSortOrder(e.target.value);
                setPage(1);
              }}
              options={[
                { value: 'asc', label: 'Ascending' },
                { value: 'desc', label: 'Descending' },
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

        {/* Store Cards */}
        {loading ? (
          <LoadingSpinner label="Loading registered stores..." />
        ) : error ? (
          <ErrorState message={error} onRetry={fetchStores} />
        ) : stores.length === 0 ? (
          <EmptyState
            title="No stores found"
            description="No registered stores matched your search criteria."
            action={
              <Button variant="secondary" size="sm" onClick={handleReset}>
                Reset Filters
              </Button>
            }
          />
        ) : (
          <>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
              {stores.map((store) => {
                const hasRated = Boolean(store.userRating);
                return (
                  <article
                    key={store.id}
                    className="flex flex-col justify-between rounded-lg border border-border bg-white p-5 shadow-sm"
                  >
                    <div className="space-y-3">
                      <div>
                        <h2 className="text-base font-semibold text-navy">{store.name}</h2>
                        <p className="mt-1 flex items-start gap-1.5 text-xs text-muted">
                          <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                          <span>{store.address}</span>
                        </p>
                      </div>

                      <div className="grid grid-cols-2 gap-3 rounded-md bg-slate-50 p-3">
                        <div>
                          <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">
                            Overall Rating
                          </p>
                          {store.averageRating === null ? (
                            <p className="mt-1 text-xs italic text-muted">Not rated yet</p>
                          ) : (
                            <div className="mt-1 flex items-center gap-1.5">
                              <Star className="h-4 w-4 fill-star text-star" />
                              <span className="text-sm font-bold text-navy">
                                {formatRating(store.averageRating)}
                              </span>
                              <span className="text-xs text-muted">({store.totalRatings})</span>
                            </div>
                          )}
                        </div>

                        <div>
                          <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">
                            Your Rating
                          </p>
                          {hasRated ? (
                            <div className="mt-1 flex items-center gap-1.5">
                              <StarRating value={store.userRating} size="sm" />
                              <span className="text-xs font-semibold text-ink">
                                {store.userRating}/5
                              </span>
                            </div>
                          ) : (
                            <p className="mt-1 text-xs text-muted">Not submitted</p>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="mt-4 pt-2">
                      <Button
                        variant={hasRated ? 'secondary' : 'primary'}
                        className="w-full"
                        onClick={() => setActiveStore(store)}
                      >
                        {hasRated ? 'Modify Rating' : 'Submit Rating'}
                      </Button>
                    </div>
                  </article>
                );
              })}
            </div>

            {pagination && pagination.totalPages > 1 && (
              <div className="overflow-hidden rounded-lg border border-border bg-white shadow-sm">
                <Pagination
                  page={pagination.page}
                  totalPages={pagination.totalPages}
                  totalRecords={pagination.totalRecords}
                  limit={pagination.limit}
                  onPageChange={setPage}
                />
              </div>
            )}
          </>
        )}
      </div>

      <RatingModal
        store={activeStore}
        isOpen={Boolean(activeStore)}
        onClose={() => setActiveStore(null)}
        onSubmit={handleRatingSubmit}
        submitting={submittingRating}
      />
    </DashboardLayout>
  );
}
