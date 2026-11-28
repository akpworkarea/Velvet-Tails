import React from 'react';
import { SlidersHorizontal } from 'lucide-react';
import GridToggle from './GridToggle';
import SortSelect from './SortSelect';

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
    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 py-4 border-b border-velvet-line font-body text-xs text-velvet-muted">
      <span aria-live="polite">
        {total === 0 ? (
          'No products found'
        ) : (
          <>
            Showing <span className="font-semibold text-velvet-ink">{from}–{to}</span> of{' '}
            <span className="font-semibold text-velvet-ink">{total}</span> {noun}
          </>
        )}
      </span>

      <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-end">
        <button
          type="button"
          onClick={onOpenFilterSheet}
          className="lg:hidden inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-velvet-line bg-white text-velvet-ink font-semibold"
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
