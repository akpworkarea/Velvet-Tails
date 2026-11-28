// Mobile and tablet Tag Shop bottom filter sheet with focus trapping; props: { isOpen, onClose, resultCount, ...panelProps }.
import React, { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import FilterPanel from './FilterPanel';
import Button from '../ui/Button';
import { cn } from '@/utils/cn';
import { recipes } from '@/theme/recipes';

export default function FilterSheet({ isOpen, onClose, resultCount, ...panelProps }) {
  const sheetRef = useRef(null);
  const closeBtnRef = useRef(null);
  const prevFocusRef = useRef(null);

  // Lock body scroll, manage focus, trap Tab, and close on Escape while sheet is open
  useEffect(() => {
    if (!isOpen) return undefined;

    prevFocusRef.current = document.activeElement;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusTimer = setTimeout(() => {
      closeBtnRef.current?.focus();
    }, 0);

    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key !== 'Tab' || !sheetRef.current) return;
      const focusable = sheetRef.current.querySelectorAll(
        'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
      );
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', onKeyDown);
    return () => {
      clearTimeout(focusTimer);
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = prevOverflow;
      if (prevFocusRef.current && typeof prevFocusRef.current.focus === 'function') {
        prevFocusRef.current.focus();
      }
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 lg:hidden flex flex-col justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Filters"
    >
      <div className="absolute inset-0 bg-velvet-plum/60" onClick={onClose} aria-hidden="true" />

      <div
        ref={sheetRef}
        className="relative bg-white rounded-t-[36px] border-t-3 border-x-3 border-velvet-plum max-h-[88dvh] flex flex-col shadow-pop overflow-hidden animate-slideUp"
      >
        <div className="px-5 pt-3 pb-3.5 border-b-2 border-dashed border-velvet-plum space-y-2.5">
          <div className="w-12 h-1.5 rounded-full bg-velvet-golden mx-auto" aria-hidden="true" />
          <div className="flex items-center justify-between">
            <h3 className="font-display font-bold text-xl text-velvet-plum">Filters</h3>
            <button
              ref={closeBtnRef}
              type="button"
              onClick={onClose}
              aria-label="Close filters"
              className={cn(
                'w-11 h-11 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full border-3 border-velvet-plum bg-white text-velvet-plum hover:bg-velvet-lavender transition-colors',
                recipes.focusRing
              )}
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="px-5 py-4 overflow-y-auto flex-1">
          <FilterPanel {...panelProps} />
        </div>

        <div className="p-4 border-t-3 border-velvet-plum bg-velvet-page flex gap-3 pb-[max(1rem,env(safe-area-inset-bottom))]">
          <Button
            type="button"
            variant="outline"
            size="md"
            onClick={panelProps.clearAllFilters}
            className="flex-1"
          >
            Clear all
          </Button>
          <Button type="button" variant="primary" size="md" onClick={onClose} className="flex-1">
            {typeof resultCount === 'number' ? `Show ${resultCount} pieces` : 'Apply Filters'}
          </Button>
        </div>
      </div>
    </div>
  );
}
