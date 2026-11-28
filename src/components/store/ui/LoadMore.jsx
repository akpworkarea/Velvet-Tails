// src/components/store/ui/LoadMore.jsx
import React from 'react';

export default function LoadMore({ currentCount, totalCount, onLoadMore, label = 'Load More Products' }) {
  if (currentCount >= totalCount) return null;

  const percent = Math.min(100, Math.round((currentCount / totalCount) * 100));

  return (
    <div className="mt-12 text-center space-y-3 font-body">
      <div className="max-w-xs mx-auto bg-velvet-line h-1 rounded-full overflow-hidden">
        <div
          className="bg-velvet-purple h-full transition-all duration-300"
          style={{ width: `${percent}%` }}
        />
      </div>
      <p className="text-xs text-velvet-muted">
        Showing {currentCount} of {totalCount} products
      </p>
      <button
        type="button"
        onClick={onLoadMore}
        className="px-8 py-3 rounded-lg bg-velvet-plum hover:bg-velvet-ink text-white text-xs font-semibold uppercase tracking-wider transition-colors shadow-md"
      >
        {label}
      </button>
    </div>
  );
}
