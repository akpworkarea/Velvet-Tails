// Numbered circular Tag Shop pagination bar; props: { currentPage, totalPages, onPageChange }.
import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/utils/cn';
import { recipes } from '@/theme/recipes';

export default function Pagination({ currentPage, totalPages, onPageChange }) {
  if (totalPages <= 1) return null;

  const pages = [];
  for (let i = 1; i <= totalPages; i++) {
    // Show first, last, and pages around current
    if (i === 1 || i === totalPages || (i >= currentPage - 1 && i <= currentPage + 1)) {
      pages.push(i);
    } else if (pages[pages.length - 1] !== '...') {
      pages.push('...');
    }
  }

  const circleBtn = cn(
    'w-[42px] h-[42px] sm:w-12 sm:h-12 inline-flex items-center justify-center rounded-full border-3 border-velvet-plum shadow-sticker-sm text-xs sm:text-sm font-extrabold transition-colors duration-fast',
    recipes.stickerInteractive,
    recipes.focusRing
  );

  return (
    <nav aria-label="Pagination" className="flex items-center justify-center gap-2 pt-6 font-body">
      <button
        type="button"
        disabled={currentPage === 1}
        onClick={() => onPageChange(currentPage - 1)}
        aria-label="Previous page"
        className={cn(
          circleBtn,
          'bg-white text-velvet-plum hover:bg-velvet-lavender disabled:opacity-40 disabled:shadow-none disabled:cursor-not-allowed disabled:transform-none'
        )}
      >
        <ChevronLeft className="w-4 h-4" />
      </button>

      {pages.map((p, idx) =>
        p === '...' ? (
          <span
            key={`ellipsis-${idx}`}
            className="hidden sm:inline-flex px-1.5 text-sm font-extrabold text-velvet-muted"
            aria-hidden="true"
          >
            ...
          </span>
        ) : (
          <button
            key={p}
            type="button"
            onClick={() => onPageChange(p)}
            aria-current={currentPage === p ? 'page' : undefined}
            className={cn(
              circleBtn,
              Math.abs(p - currentPage) > 1 && 'hidden sm:inline-flex',
              currentPage === p
                ? 'bg-velvet-purple text-white'
                : 'bg-white text-velvet-plum hover:bg-velvet-lavender'
            )}
          >
            {p}
          </button>
        )
      )}

      <button
        type="button"
        disabled={currentPage === totalPages}
        onClick={() => onPageChange(currentPage + 1)}
        aria-label="Next page"
        className={cn(
          circleBtn,
          'bg-white text-velvet-plum hover:bg-velvet-lavender disabled:opacity-40 disabled:shadow-none disabled:cursor-not-allowed disabled:transform-none'
        )}
      >
        <ChevronRight className="w-4 h-4" />
      </button>
    </nav>
  );
}