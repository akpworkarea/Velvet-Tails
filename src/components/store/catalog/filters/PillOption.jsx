// Selectable Tag Shop pill option for size and life stage filters; props: { label, active, onClick, count }.
import React from 'react';
import { cn } from '@/utils/cn';
import { recipes } from '@/theme/recipes';

export default function PillOption({ label, active, onClick, count }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={!!active}
      className={cn(
        'inline-flex items-center justify-center gap-1 px-3.5 py-1.5 min-h-[44px] lg:min-h-[36px] rounded-full border-3 border-velvet-plum text-xs font-body font-extrabold capitalize transition-colors duration-fast',
        recipes.stickerInteractive,
        recipes.focusRing,
        active
          ? 'bg-velvet-purple text-white shadow-sticker-sm'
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
