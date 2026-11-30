// Five-star rating display for product reviews; props: { value, size = 'w-4 h-4' }.
import React from 'react';
import { Star } from 'lucide-react';
import { cn } from '@/utils/cn';

export default function Stars({ value, size = 'w-4 h-4' }) {
  return (
    <span className="inline-flex items-center gap-0.5" aria-label={`${value} out of 5`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Star
          key={i}
          className={cn(
            size,
            i <= Math.round(value)
              ? 'text-velvet-gold-ink fill-velvet-golden'
              : 'text-velvet-lavender-deep fill-velvet-lavender-deep'
          )}
        />
      ))}
    </span>
  );
}
