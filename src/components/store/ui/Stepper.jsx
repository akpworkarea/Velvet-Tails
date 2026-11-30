// Chunky Tag Shop pill quantity stepper; props: { value = 1, min = 1, max = 99, onChange }.
import React from 'react';
import { Minus, Plus } from 'lucide-react';
import { cn } from '@/utils/cn';
import { recipes } from '@/theme/recipes';

export default function Stepper({ value = 1, min = 1, max = 99, onChange }) {
  const btnCls = cn(
    'w-11 h-11 min-w-[44px] min-h-[44px] rounded-full inline-flex items-center justify-center text-velvet-plum hover:bg-velvet-lavender transition-colors duration-fast disabled:opacity-30 disabled:hover:bg-transparent disabled:cursor-not-allowed',
    recipes.focusRing
  );

  return (
    <div className="inline-flex items-center h-[52px] md:h-[56px] px-1 rounded-full border-3 border-velvet-plum bg-white shadow-sticker-sm shrink-0">
      <button
        type="button"
        disabled={value <= min}
        onClick={() => onChange(Math.max(min, value - 1))}
        className={btnCls}
        aria-label="Decrease quantity"
      >
        <Minus className="w-4 h-4" strokeWidth={2.5} />
      </button>
      <span className="w-9 text-center font-display font-bold text-base text-velvet-plum tabular-nums">
        {value}
      </span>
      <button
        type="button"
        disabled={value >= max}
        onClick={() => onChange(Math.min(max, value + 1))}
        className={btnCls}
        aria-label="Increase quantity"
      >
        <Plus className="w-4 h-4" strokeWidth={2.5} />
      </button>
    </div>
  );
}