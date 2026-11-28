// Selectable colour swatch circle (with text pill fallback when hex missing); props: { label, count, hex, active, onClick }.
import React from 'react';
import { cn } from '@/utils/cn';
import { recipes } from '@/theme/recipes';

export default function SwatchOption({ label, count, hex, active, onClick }) {
  return (
    <button
      type="button"
      title={count != null ? `${label} (${count})` : label}
      aria-label={`Colour ${label}`}
      aria-pressed={!!active}
      onClick={onClick}
      className={cn(
        'min-w-8 h-8 rounded-full border-3 border-velvet-plum flex items-center justify-center text-xs font-bold capitalize transition-transform duration-fast',
        recipes.focusRing,
        hex ? 'w-8' : 'px-3 bg-velvet-lavender text-velvet-plum',
        active
          ? 'ring-2 ring-velvet-golden ring-offset-2 ring-offset-white scale-105'
          : 'hover:scale-105'
      )}
      style={hex ? { backgroundColor: hex } : undefined}
    >
      {!hex && label}
    </button>
  );
}
