// src/components/store/ui/Stepper.jsx
import React from 'react';
import { Minus, Plus } from 'lucide-react';

export default function Stepper({ value = 1, min = 1, max = 99, onChange }) {
  return (
    <div className="inline-flex items-center border border-velvet-line rounded-lg bg-white overflow-hidden">
      <button
        type="button"
        disabled={value <= min}
        onClick={() => onChange(Math.max(min, value - 1))}
        className="p-2 text-velvet-ink hover:bg-velvet-lavender disabled:opacity-30 disabled:hover:bg-transparent"
        aria-label="Decrease quantity"
      >
        <Minus className="w-3.5 h-3.5" />
      </button>
      <span className="w-10 text-center text-xs font-body font-semibold text-velvet-ink">
        {value}
      </span>
      <button
        type="button"
        disabled={value >= max}
        onClick={() => onChange(Math.min(max, value + 1))}
        className="p-2 text-velvet-ink hover:bg-velvet-lavender disabled:opacity-30 disabled:hover:bg-transparent"
        aria-label="Increase quantity"
      >
        <Plus className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}