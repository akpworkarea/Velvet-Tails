// Radio-style selectable card for delivery addresses; props: { selected = false, onClick, children, className = '', ...rest }.
import React from 'react';
import { Check } from 'lucide-react';
import { cn } from '@/utils/cn';
import { recipes } from '@/theme/recipes';

export default function SelectableCard({ selected = false, onClick, children, className = '', ...rest }) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={!!selected}
      onClick={onClick}
      className={cn(
        'relative w-full min-h-[44px] text-left p-4 rounded-3xl border-3 border-velvet-plum font-body transition-colors duration-fast',
        recipes.focusRing,
        selected
          ? 'bg-velvet-lavender ring-[3px] ring-velvet-golden ring-offset-2 ring-offset-white shadow-sticker-sm'
          : 'bg-white hover:bg-velvet-lavender/50',
        className
      )}
      {...rest}
    >
      {selected && (
        <span
          aria-hidden="true"
          className="absolute top-3.5 right-3.5 w-6 h-6 rounded-full bg-velvet-purple border-2 border-velvet-plum text-white flex items-center justify-center shrink-0"
        >
          <Check className="w-3.5 h-3.5" strokeWidth={3} />
        </span>
      )}
      {children}
    </button>
  );
}
