// StarRating — Interactive star rating component
// Demonstrates props, controlled component pattern, and useCallback
import { useCallback } from 'react';

function StarRating({ rating = 0, onRate, maxStars = 5, size = 'md', readOnly = false }) {
  // useCallback to memoize click handlers
  const handleClick = useCallback(
    (starIndex) => {
      if (!readOnly && onRate) {
        onRate(starIndex);
      }
    },
    [readOnly, onRate]
  );

  const sizeClass = size === 'sm' ? 'star-rating-sm' : '';

  return (
    <div className={`star-rating ${sizeClass}`} role="group" aria-label="Star rating">
      {Array.from({ length: maxStars }, (_, i) => {
        const starValue = i + 1;
        const isFilled = starValue <= rating;

        return (
          <button
            key={starValue}
            type="button"
            className={`star-rating-btn ${isFilled ? 'filled' : ''}`}
            onClick={() => handleClick(starValue)}
            disabled={readOnly}
            aria-label={`${starValue} star${starValue > 1 ? 's' : ''}`}
            style={readOnly ? { cursor: 'default' } : {}}
          >
            {isFilled ? '★' : '☆'}
          </button>
        );
      })}
    </div>
  );
}

export default StarRating;
