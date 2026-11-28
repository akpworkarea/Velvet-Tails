// Colour swatch dots row (up to 5 dots plus overflow count); props: { swatches = [], max = 5, className = '' }.
import React from 'react';
import { cn } from '@/utils/cn';

export default function SwatchDots({ swatches = [], max = 5, className = '' }) {
  if (!swatches?.length) return null;

  return (
    <div className={cn('flex items-center justify-center gap-1.5', className)} aria-label="Available colours">
      {swatches.slice(0, max).map((s) => (
        <span
          key={s.name}
          title={s.name}
          className={cn('w-4 h-4 rounded-full border-2 border-velvet-plum', !s.hex && 'bg-velvet-lavender-deep')}
          style={s.hex ? { backgroundColor: s.hex } : undefined}
        />
      ))}
      {swatches.length > max && (
        <span className="text-xs font-bold text-velvet-muted">+{swatches.length - max}</span>
      )}
    </div>
  );
}
