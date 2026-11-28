// Dual-handle native price range slider committing in paise on release; props: { bounds, min, max, onCommit }.
import React, { useState } from 'react';
import { formatPrice } from '@/utils/formatters';

export const PRICE_STEP = 5000; // ₹50 in paise

export default function PriceRange({ bounds, min, max, onCommit }) {
  const [draft, setDraft] = useState({ lo: min ?? bounds.min, hi: max ?? bounds.max });
  const commit = (next = draft) =>
    onCommit({
      minPrice: next.lo <= bounds.min ? null : next.lo,
      maxPrice: next.hi >= bounds.max ? null : next.hi,
    });

  const span = bounds.max - bounds.min || 1;
  const left = ((draft.lo - bounds.min) / span) * 100;
  const right = ((draft.hi - bounds.min) / span) * 100;
  const handlers = { onPointerUp: () => commit(), onKeyUp: () => commit(), onBlur: () => commit() };

  return (
    <div className="space-y-3">
      <div className="relative h-7">
        <div className="absolute left-0 right-0 top-1/2 -translate-y-1/2 h-2 rounded-full bg-velvet-lavender-deep" />
        <div
          className="absolute top-1/2 -translate-y-1/2 h-2 rounded-full bg-velvet-purple"
          style={{ left: `${left}%`, right: `${100 - right}%` }}
        />
        <input
          type="range"
          className="price-range"
          aria-label="Minimum price"
          min={bounds.min}
          max={bounds.max}
          step={PRICE_STEP}
          value={draft.lo}
          onChange={(e) => setDraft((d) => ({ ...d, lo: Math.min(+e.target.value, d.hi - PRICE_STEP) }))}
          {...handlers}
        />
        <input
          type="range"
          className="price-range"
          aria-label="Maximum price"
          min={bounds.min}
          max={bounds.max}
          step={PRICE_STEP}
          value={draft.hi}
          onChange={(e) => setDraft((d) => ({ ...d, hi: Math.max(+e.target.value, d.lo + PRICE_STEP) }))}
          {...handlers}
        />
      </div>
      <div className="flex items-center justify-between text-xs font-bold">
        <span className="text-velvet-plum">{formatPrice(draft.lo)}</span>
        <span className="text-velvet-muted">to</span>
        <span className="text-velvet-plum">{formatPrice(draft.hi)}</span>
      </div>
    </div>
  );
}
