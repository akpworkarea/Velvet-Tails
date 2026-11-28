// src/components/store/catalog/FilterSheet.jsx
// Mobile / tablet bottom sheet around the shared FilterPanel.
import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import FilterPanel from './FilterPanel';

export default function FilterSheet({ isOpen, onClose, resultCount, ...panelProps }) {
  // Esc closes, and the page behind must not scroll while the sheet is open
  useEffect(() => {
    if (!isOpen) return undefined;
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 lg:hidden flex flex-col justify-end" role="dialog" aria-modal="true" aria-label="Filters">
      <div className="absolute inset-0 bg-velvet-plum/60 backdrop-blur-xs" onClick={onClose} />

      <div className="relative bg-white rounded-t-3xl max-h-[88vh] flex flex-col shadow-pop overflow-hidden animate-slideUp">
        <div className="px-5 py-4 border-b border-velvet-line flex items-center justify-between">
          <h3 className="font-display font-bold text-base text-velvet-ink">Filters</h3>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 flex items-center justify-center rounded-full text-velvet-muted hover:text-velvet-ink hover:bg-velvet-lavender"
            aria-label="Close filters"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-5 py-4 overflow-y-auto flex-1">
          <FilterPanel {...panelProps} />
        </div>

        <div className="p-4 border-t border-velvet-line bg-velvet-cream flex gap-3 pb-[max(1rem,env(safe-area-inset-bottom))]">
          <button
            type="button"
            onClick={panelProps.clearAllFilters}
            className="flex-1 py-3 text-xs font-semibold uppercase tracking-wider border border-velvet-purple text-velvet-purple rounded-lg"
          >
            Clear All
          </button>
          <button
            type="button"
            onClick={onClose}
            className="flex-1 py-3 text-xs font-semibold uppercase tracking-wider bg-velvet-purple text-white rounded-lg shadow-md"
          >
            {typeof resultCount === 'number' ? `Show ${resultCount} Results` : 'Apply Filters'}
          </button>
        </div>
      </div>
    </div>
  );
}
