import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import Button from '../common/Button';
import StarRating from './StarRating';

export default function RatingModal({ store, isOpen, onClose, onSubmit, submitting }) {
  const [selectedRating, setSelectedRating] = useState(0);
  const [error, setError] = useState('');

  const isModify = Boolean(store?.userRating);

  useEffect(() => {
    if (isOpen && store) {
      setSelectedRating(store.userRating || 0);
      setError('');
    }
  }, [isOpen, store]);

  if (!isOpen || !store) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!Number.isInteger(selectedRating) || selectedRating < 1 || selectedRating > 5) {
      setError('Please select a rating between 1 and 5 stars.');
      return;
    }
    setError('');
    onSubmit(store, selectedRating);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-navy/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="rating-modal-title"
    >
      <div className="w-full max-w-md rounded-lg border border-border bg-white shadow-lg">
        <div className="flex items-start justify-between border-b border-border px-5 py-4">
          <div>
            <h2 id="rating-modal-title" className="text-base font-semibold text-navy">
              {isModify ? 'Modify Your Rating' : 'Submit Store Rating'}
            </h2>
            <p className="mt-0.5 text-xs text-muted">{store.name}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close rating modal"
            className="rounded p-1 text-muted hover:bg-slate-100 hover:text-ink"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 p-5">
          <div className="rounded-md bg-slate-50 p-4 text-center">
            <p className="mb-3 text-sm font-medium text-ink">
              Select a rating from 1 to 5 stars
            </p>
            <div className="flex justify-center">
              <StarRating
                interactive
                size="lg"
                value={selectedRating}
                onChange={(val) => {
                  setSelectedRating(val);
                  setError('');
                }}
                label={`Rate ${store.name}`}
              />
            </div>
            <p className="mt-2.5 text-xs font-medium text-muted">
              {selectedRating > 0
                ? `Selected: ${selectedRating} out of 5 ${selectedRating === 1 ? 'star' : 'stars'}`
                : 'No rating selected yet'}
            </p>
            {error && (
              <p className="mt-2 text-xs font-medium text-danger" role="alert">
                {error}
              </p>
            )}
          </div>

          <div className="flex items-center justify-end gap-2">
            <Button variant="secondary" onClick={onClose} disabled={submitting}>
              Cancel
            </Button>
            <Button type="submit" loading={submitting}>
              {isModify ? 'Update Rating' : 'Confirm & Submit'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
