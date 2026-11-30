// Palette-only Tag Shop order status pill with glyph prefixes; props: { status = 'pending', size = 'sm', className = '' }.
import React from 'react';
import { cn } from '@/utils/cn';

const STYLES = {
  pending: {
    cls: 'bg-white text-velvet-plum border-dashed border-velvet-plum',
    glyph: '…',
  },
  confirmed: {
    cls: 'bg-velvet-lavender-deep text-velvet-plum border-solid border-velvet-plum',
    glyph: '•',
  },
  processing: {
    cls: 'bg-velvet-lavender-deep text-velvet-plum border-solid border-velvet-plum',
    glyph: '•',
  },
  shipped: {
    cls: 'bg-velvet-golden text-velvet-plum border-solid border-velvet-plum',
    glyph: '→',
  },
  delivered: {
    cls: 'bg-velvet-plum text-white border-solid border-velvet-plum',
    glyph: '✓',
  },
  cancelled: {
    cls: 'bg-white text-velvet-plum border-dashed border-velvet-plum line-through',
    glyph: '✕',
  },
  refunded: {
    cls: 'bg-velvet-lavender text-velvet-plum border-dashed border-velvet-plum',
    glyph: '↺',
  },
};

const SIZES = {
  sm: 'px-3 py-1 text-[11px]',
  lg: 'px-4 py-1.5 text-[13px]',
};

export default function OrderStatusBadge({ status = 'pending', size = 'sm', className = '' }) {
  const key = String(status).toLowerCase();
  const cfg = STYLES[key] || STYLES.confirmed;

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border-2 font-body font-extrabold uppercase tracking-wider leading-none whitespace-nowrap',
        SIZES[size] || SIZES.sm,
        cfg.cls,
        className
      )}
    >
      <span aria-hidden="true">{cfg.glyph}</span>
      <span>{key.replace(/_/g, ' ')}</span>
    </span>
  );
}
