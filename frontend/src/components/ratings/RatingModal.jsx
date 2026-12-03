import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import Button from '../common/Button';
import StarRating from './StarRating';

const RATING_LABELS = {
  1: '1 / 5 — Poor',
  2: '2 / 5 — Fair',
  3: '3 / 5 — Good',
  4: '4 / 5 — Very Good',
  5: '5 / 5 — Excellent',
};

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

  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && !submitting) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, submitting, onClose]);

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
      className="fixed inset-0 z-50 flex items-center justify-center bg-navy/60 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="rating-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !submitting) {
          onClose();
        }
      }}
    >
      <div className="w-full max-w-md overflow-hidden rounded-2xl border border-border bg-surface/95 shadow-2xl backdrop-blur-xl">
        <div className="flex items-start justify-between border-b border-border bg-sand/60 px-6 py-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-primary">
              {isModify ? 'Update Rating' : 'New Rating'}
            </p>
            <h2 id="rating-modal-title" className="mt-0.5 text-base font-semibold text-navy">
              {store.name}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close rating modal"
            className="rounded p-1 text-muted hover:bg-sand hover:text-navy"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 p-6">
          <div className="rounded-xl border border-border bg-sand/60 p-5 text-center">
            <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted">
              Select a rating (1 to 5 stars)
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
            <p className="mt-3 text-sm font-semibold text-navy">
              {RATING_LABELS[selectedRating] || 'Choose a star rating above'}
            </p>
            {isModify && (
              <p className="mt-1 text-xs text-muted">
                Current submitted rating: <span className="font-semibold">{store.userRating}/5</span>
              </p>
            )}
            {error && (
              <p className="mt-2 text-xs font-medium text-danger" role="alert">
                {error}
              </p>
            )}
          </div>

          <div className="flex items-center justify-end gap-2.5 border-t border-border pt-4">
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
