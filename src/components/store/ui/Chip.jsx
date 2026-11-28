// Filter pill chip with chunky plum border; props: { label, active, onClick, count }.
import React from 'react';
import { cn } from '@/utils/cn';
import { recipes } from '@/theme/recipes';

export default function Chip({ label, active, onClick, count }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={!!active}
      className={cn(
        'inline-flex items-center gap-1.5 px-4 py-2 min-h-[44px] rounded-full border-3 border-velvet-plum text-xs font-body font-extrabold transition-colors',
        recipes.focusRing,
        active
          ? 'bg-velvet-plum text-white shadow-sticker-sm'
          : 'bg-white text-velvet-plum hover:bg-velvet-lavender'
      )}
    >
      <span>{label}</span>
      {count != null && (
        <span className={cn('text-xs font-bold', active ? 'text-velvet-golden' : 'text-velvet-muted')}>
          ({count})
        </span>
      )}
    </button>
  );
}