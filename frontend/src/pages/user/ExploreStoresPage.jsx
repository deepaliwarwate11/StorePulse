import { useCallback, useEffect, useState } from 'react';
import { MapPin, RotateCcw, Star, Pencil } from 'lucide-react';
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
        <div className="glass-light rounded-xl p-5">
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
            {pagination && (
              <div className="flex items-center justify-between text-xs text-muted">
                <p className="tabular-nums">
                  Showing <span className="font-semibold text-ink">{stores.length}</span> of{' '}
                  <span className="font-semibold text-ink">{pagination.totalRecords}</span>{' '}
                  registered stores
                </p>
              </div>
            )}

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
              {stores.map((store) => {
                const hasRated = Boolean(store.userRating);
                return (
                  <article
                    key={store.id}
                    className="glass-light group relative flex flex-col justify-between overflow-hidden rounded-xl transition-all duration-200 ease-out hover:-translate-y-1 hover:border-primary/40 hover:shadow-xl hover:shadow-navy/5"
                  >
                    <div
                      className={`h-1 w-full ${
                        hasRated
                          ? 'bg-gradient-to-r from-primary to-roseaccent'
                          : 'bg-gradient-to-r from-amber-400 to-star'
                      }`}
                    />
                    <div className="p-5">
                      <div className="flex items-start justify-between gap-3">
                        <h2 className="text-base font-semibold leading-snug text-navy">
                          {store.name}
                        </h2>
                        {store.averageRating !== null ? (
                          <span className="tabular-nums inline-flex shrink-0 items-center gap-1 rounded border border-amber-200 bg-amber-50 px-2 py-0.5 text-xs font-semibold text-amber-900">
                            <Star className="h-3.5 w-3.5 fill-star text-star" />
                            {formatRating(store.averageRating)}
                          </span>
                        ) : (
                          <span className="shrink-0 rounded border border-border bg-sand px-2 py-0.5 text-[11px] font-medium text-muted">
                            Unrated
                          </span>
                        )}
                      </div>

                      <p className="mt-2 flex items-start gap-1.5 text-xs leading-relaxed text-muted">
                        <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary/65" />
                        <span>{store.address}</span>
                      </p>

                      <div className="mt-4 grid grid-cols-2 gap-3 rounded-md border border-border bg-sand/60 p-3">
                        <div>
                          <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">
                            Overall Rating
                          </p>
                          {store.averageRating === null ? (
                            <p className="mt-1 text-xs italic text-muted">Not rated yet</p>
                          ) : (
                            <div className="tabular-nums mt-1 flex items-baseline gap-1.5">
                              <span className="text-sm font-bold text-navy">
                                {formatRating(store.averageRating)}
                              </span>
                              <span className="text-xs text-muted">
                                ({store.totalRatings}{' '}
                                {store.totalRatings === 1 ? 'rating' : 'ratings'})
                              </span>
                            </div>
                          )}
                        </div>

                        <div className="border-l border-border pl-3">
                          <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">
                            Your Rating
                          </p>
                          {hasRated ? (
                            <div className="mt-1 flex items-center gap-1.5">
                              <StarRating value={store.userRating} size="sm" />
                              <span className="tabular-nums text-xs font-semibold text-ink">
                                {store.userRating}/5
                              </span>
                            </div>
                          ) : (
                            <p className="mt-1 text-xs text-muted">Not submitted</p>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="border-t border-border bg-sand/40 px-5 py-3.5">
                      <Button
                        variant={hasRated ? 'secondary' : 'primary'}
                        className="w-full"
                        onClick={() => setActiveStore(store)}
                      >
                        {hasRated ? (
                          <>
                            <Pencil className="h-3.5 w-3.5" />
                            Modify Rating
                          </>
                        ) : (
                          <>
                            <Star className="h-3.5 w-3.5" />
                            Submit Rating
                          </>
                        )}
                      </Button>
                    </div>
                  </article>
                );
              })}
            </div>

            {pagination && pagination.totalPages > 1 && (
              <div className="glass-light overflow-hidden rounded-xl">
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
