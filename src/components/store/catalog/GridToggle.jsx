// 44px grid and list view switcher buttons; props: { isListView, onToggle, className = '' }.
import React from 'react';
import { LayoutGrid, List } from 'lucide-react';
import { cn } from '@/utils/cn';
import { recipes } from '@/theme/recipes';

export default function GridToggle({ isListView, onToggle, className = '' }) {
  const baseBtn = cn(
    'w-11 h-11 min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-xl border-3 border-velvet-plum transition-colors duration-fast',
    recipes.stickerInteractive,
    recipes.focusRing
  );

  return (
    <div className={cn('flex items-center gap-2', className)}>
      <button
        type="button"
        onClick={() => onToggle(false)}
        aria-pressed={!isListView}
        aria-label="Grid view"
        className={cn(
          baseBtn,
          !isListView
            ? 'bg-velvet-purple text-white shadow-sticker-sm'
            : 'bg-white text-velvet-plum hover:bg-velvet-lavender'
        )}
      >
        <LayoutGrid className="w-4 h-4" />
      </button>
      <button
        type="button"
        onClick={() => onToggle(true)}
        aria-pressed={!!isListView}
        aria-label="List view"
        className={cn(
          baseBtn,
          isListView
            ? 'bg-velvet-purple text-white shadow-sticker-sm'
            : 'bg-white text-velvet-plum hover:bg-velvet-lavender'
        )}
      >
        <List className="w-4 h-4" />
      </button>
    </div>
  );
}
