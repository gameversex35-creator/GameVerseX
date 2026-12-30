import React, { useState } from 'react';
import { Star } from 'lucide-react';

interface StarRatingDisplayProps {
  rating: number;
  size?: 'sm' | 'md';
}

export const StarRatingDisplay: React.FC<StarRatingDisplayProps> = ({
  rating,
  size = 'sm',
}) => {
  const iconClass = size === 'sm' ? 'h-3.5 w-3.5' : 'h-4 w-4';
  const rounded = Math.round(rating);

  return (
    <span
      className="inline-flex items-center gap-0.5"
      aria-label={`${rating.toFixed(1)} out of 5 stars`}
    >
      {[1, 2, 3, 4, 5].map((value) => (
        <Star
          key={value}
          className={`${iconClass} ${
            value <= rounded
              ? 'fill-amber-400 text-amber-400'
              : 'text-gray-600'
          }`}
          aria-hidden="true"
        />
      ))}
    </span>
  );
};

interface StarRatingInputProps {
  value: number;
  onChange: (value: number) => void;
  disabled?: boolean;
}

export const StarRatingInput: React.FC<StarRatingInputProps> = ({
  value,
  onChange,
  disabled = false,
}) => {
  const [hovered, setHovered] = useState<number>(0);
  const display = hovered || value;

  return (
    <div
      className="inline-flex items-center gap-1"
      role="radiogroup"
      aria-label="Plugin rating"
      onMouseLeave={() => setHovered(0)}
    >
      {[1, 2, 3, 4, 5].map((star) => {
        const active = star <= display;
        return (
          <button
            key={star}
            type="button"
            disabled={disabled}
            role="radio"
            aria-checked={value === star}
            aria-label={`${star} star${star === 1 ? '' : 's'}`}
            onMouseEnter={() => setHovered(star)}
            onClick={() => onChange(star)}
            className="rounded p-0.5 transition hover:scale-110 focus:outline-none focus:ring-2 focus:ring-[#18a0fb] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Star
              className={`h-6 w-6 transition ${
                active
                  ? 'fill-amber-400 text-amber-400'
                  : 'text-gray-600 hover:text-amber-300'
              }`}
              aria-hidden="true"
            />
          </button>
        );
      })}
      {value > 0 && (
        <span className="ml-2 text-xs font-semibold text-gray-300">
          {value} / 5
        </span>
      )}
    </div>
  );
};
