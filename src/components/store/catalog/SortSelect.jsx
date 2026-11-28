// Native outlined pill sort dropdown; props: { value, onChange, showRelevance = false, className = '' }.
import React from 'react';
import { ChevronDown } from 'lucide-react';
import { SORTS } from '@/utils/catalogParams';
import { cn } from '@/utils/cn';
import { recipes } from '@/theme/recipes';

export default function SortSelect({ value, onChange, showRelevance = false, className = '' }) {
  const options = showRelevance ? [{ value: 'relevance', label: 'Most relevant' }, ...SORTS] : SORTS;

  return (
    <div className={cn('flex items-center gap-2 font-body text-xs', className)}>
      <label htmlFor="sort-select" className="text-velvet-plum font-bold hidden sm:inline">
        Sort by:
      </label>
      <div className="relative inline-flex items-center">
        <select
          id="sort-select"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={cn(
            'appearance-none bg-white border-3 border-velvet-plum rounded-full shadow-sticker-sm pl-4 pr-10 min-h-[44px] text-xs font-extrabold text-velvet-plum cursor-pointer hover:bg-velvet-lavender transition-colors',
            recipes.focusRing
          )}
        >
          {options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        <ChevronDown
          aria-hidden="true"
          className="w-4 h-4 text-velvet-plum pointer-events-none absolute right-3.5"
        />
      </div>
    </div>
  );
}
