// Interactive 5-star breakdown bar button for review filtering; props: { star, count = 0, percent = 0, active = false, onClick }.
import React from 'react';
import { cn } from '@/utils/cn';
import { recipes } from '@/theme/recipes';

export default function RatingBar({ star, count = 0, percent = 0, active = false, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={!!active}
      className={cn(
        'w-full min-h-[44px] md:min-h-[36px] flex items-center gap-2.5 text-xs font-bold group rounded-full px-1',
        recipes.focusRing
      )}
    >
      <span className="w-7 text-left text-velvet-plum">{star}★</span>
      <span className="flex-1 h-3.5 rounded-full border-3 border-velvet-plum bg-velvet-lavender overflow-hidden">
        <span
          className={cn(
            'block h-full transition-[width] duration-base',
            active ? 'bg-velvet-purple' : 'bg-velvet-golden'
          )}
          style={{ width: `${percent}%` }}
        />
      </span>
      <span className="w-8 text-right text-velvet-plum tabular-nums">{count}</span>
    </button>
  );
}
