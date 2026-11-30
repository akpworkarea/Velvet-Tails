// Gold-ink star rating display showing count only when provided; props: { rating = 0, count = 0, showIfNoCount = false, className = '' }.
import React from 'react';
import { Star } from 'lucide-react';
import { cn } from '@/utils/cn';

export default function RatingStars({ rating = 0, count = 0, showIfNoCount = false, className = '' }) {
  if (!count && !showIfNoCount) return null;

  const rounded = Math.round(rating);
  return (
    <div
      className={cn('inline-flex items-center justify-center gap-1', className)}
      aria-label={`Rated ${rating} out of 5`}
    >
      {[1, 2, 3, 4, 5].map((i) => (
        <Star
          key={i}
          className={cn(
            'w-3.5 h-3.5',
            i <= rounded
              ? 'text-velvet-gold-ink fill-velvet-golden'
              : 'text-velvet-lavender-deep fill-velvet-lavender-deep'
          )}
        />
      ))}
      {count > 0 && <span className="text-xs font-bold text-velvet-muted ml-0.5">({count})</span>}
    </div>
  );
}
