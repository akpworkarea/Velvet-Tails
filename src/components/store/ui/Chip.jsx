// Filter pill chip with chunky plum border and optional gold sale style; props: { label, active, onClick, count, sale = false, className = '' }.
import React from 'react';
import { cn } from '@/utils/cn';
import { recipes } from '@/theme/recipes';

export default function Chip({ label, active, onClick, count, sale = false, className = '' }) {
  const stateCls = sale
    ? active
      ? 'bg-velvet-golden text-velvet-plum shadow-sticker-sm underline underline-offset-2'
      : 'bg-velvet-golden/80 text-velvet-plum hover:bg-velvet-golden'
    : active
      ? 'bg-velvet-purple text-white shadow-sticker-sm'
      : 'bg-white text-velvet-plum hover:bg-velvet-lavender';

  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={!!active}
      className={cn(
        'inline-flex items-center gap-1.5 px-4 py-2 min-h-[44px] rounded-full border-3 border-velvet-plum text-xs font-body font-extrabold uppercase tracking-wider whitespace-nowrap transition-colors',
        recipes.stickerInteractive,
        recipes.focusRing,
        stateCls,
        className
      )}
    >
      <span>{label}</span>
      {count != null && (
        <span className={cn('text-xs font-bold', active && !sale ? 'text-velvet-golden' : 'text-velvet-muted')}>
          ({count})
        </span>
      )}
    </button>
  );
}