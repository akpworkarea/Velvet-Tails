// Palette-only Tag Shop product status sticker; props: { text, variant = 'free', className = '' }.
import React from 'react';
import { cn } from '@/utils/cn';

const VARIANTS = {
  bestseller: 'bg-velvet-golden text-velvet-plum border-2 border-velvet-plum',
  new: 'bg-velvet-lavender-deep text-velvet-plum border-2 border-velvet-plum',
  discount: 'bg-velvet-plum text-white border-2 border-velvet-plum',
  soldOut: 'bg-white text-velvet-plum border-2 border-dashed border-velvet-plum',
  free: 'bg-velvet-lavender text-velvet-plum border-2 border-velvet-plum',
};

export default function ProductBadge({ text, variant = 'free', className = '' }) {
  if (!text) return null;

  return (
    <span
      className={cn(
        'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-body font-extrabold uppercase tracking-wider',
        VARIANTS[variant] || VARIANTS.free,
        className
      )}
    >
      {text}
    </span>
  );
}
