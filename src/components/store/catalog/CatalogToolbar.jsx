// Catalog top toolbar with result count, mobile filter button, view toggle, and sort select; props: { total, from, to, sort, onSortChange, showRelevance, onOpenFilterSheet, isListView, onToggleView, noun }.
import React from 'react';
import { SlidersHorizontal } from 'lucide-react';
import GridToggle from './GridToggle';
import SortSelect from './SortSelect';
import { cn } from '@/utils/cn';
import { recipes } from '@/theme/recipes';

export default function CatalogToolbar({
  total,
  from = 1,
  to = 0,
  sort,
  onSortChange,
  showRelevance = false,
  onOpenFilterSheet,
  isListView,
  onToggleView,
  noun = 'pieces',
}) {
  return (
    <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-3.5 pb-4 border-b-2 border-dashed border-velvet-plum font-body text-sm text-velvet-muted">
      <span aria-live="polite" className="text-xs sm:text-sm font-semibold">
        {total === 0 ? (
          'No products found'
        ) : (
          <>
            Showing <span className="font-extrabold text-velvet-plum">{from}–{to}</span> of{' '}
            <span className="font-extrabold text-velvet-plum">{total}</span> {noun}
          </>
        )}
      </span>

      <div className="flex items-center gap-3 w-full md:w-auto justify-between md:justify-end">
        <button
          type="button"
          onClick={onOpenFilterSheet}
          className={cn(
            'lg:hidden inline-flex items-center gap-2 px-4 min-h-[44px] rounded-full border-3 border-velvet-plum bg-white text-velvet-plum shadow-sticker-sm text-xs font-extrabold uppercase tracking-wider hover:bg-velvet-lavender',
            recipes.stickerInteractive,
            recipes.focusRing
          )}
        >
          <SlidersHorizontal className="w-4 h-4 text-velvet-purple" />
          <span>Filters</span>
        </button>

        <GridToggle isListView={isListView} onToggle={onToggleView} className="hidden sm:flex" />
        <SortSelect value={sort} onChange={onSortChange} showRelevance={showRelevance} />
      </div>
    </div>
  );
}
