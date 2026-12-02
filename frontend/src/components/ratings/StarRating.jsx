import { useState } from 'react';
import { Star } from 'lucide-react';

export default function StarRating({
  value = 0,
  onChange,
  interactive = false,
  size = 'md',
  label = 'Store rating',
}) {
  const [hovered, setHovered] = useState(0);

  const sizes = {
    sm: 'h-4 w-4',
    md: 'h-5 w-5',
    lg: 'h-7 w-7',
  };

  const iconClass = sizes[size] || sizes.md;
  const activeValue = interactive && hovered > 0 ? hovered : Math.round(value || 0);

  if (!interactive) {
    return (
      <div className="inline-flex items-center gap-0.5" aria-label={`${value || 0} out of 5 stars`}>
        {[1, 2, 3, 4, 5].map((star) => {
          const filled = star <= Math.round(value || 0);
          return (
            <Star
              key={star}
              className={`${iconClass} ${
                filled ? 'fill-star text-star' : 'fill-slate-100 text-slate-300'
              }`}
            />
          );
        })}
      </div>
    );
  }

  const handleKeyDown = (e, currentStar) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
      e.preventDefault();
      onChange?.(Math.min(5, currentStar + 1));
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
      e.preventDefault();
      onChange?.(Math.max(1, currentStar - 1));
    }
  };

  return (
    <div
      role="radiogroup"
      aria-label={label}
      className="inline-flex items-center gap-1.5"
      onMouseLeave={() => setHovered(0)}
    >
      {[1, 2, 3, 4, 5].map((star) => {
        const isSelected = value === star;
        const isFilled = star <= activeValue;
        return (
          <button
            key={star}
            type="button"
            role="radio"
            aria-checked={isSelected}
            aria-label={`Rate ${star} ${star === 1 ? 'star' : 'stars'} out of 5`}
            onClick={() => onChange?.(star)}
            onMouseEnter={() => setHovered(star)}
            onKeyDown={(e) => handleKeyDown(e, star)}
            className="rounded p-1 transition-transform hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <Star
              className={`${iconClass} ${
                isFilled ? 'fill-star text-star' : 'fill-slate-100 text-slate-300'
              }`}
            />
          </button>
        );
      })}
    </div>
  );
}
