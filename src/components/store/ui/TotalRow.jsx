// Large Fredoka order total row paired with dashed plum divider; props: { label = 'Total', value, divider = 'both', className = '' }.
import React from 'react';
import { cn } from '@/utils/cn';

const DIVIDERS = {
  both: 'pt-4 pb-4 border-t-2 border-b-2 border-dashed border-velvet-plum',
  bottom: 'pb-4 border-b-2 border-dashed border-velvet-plum',
  top: 'pt-4 border-t-2 border-dashed border-velvet-plum',
  none: '',
};

export default function TotalRow({ label = 'Total', value, divider = 'both', className = '' }) {
  return (
    <div
      className={cn(
        'flex items-baseline justify-between gap-4',
        DIVIDERS[divider] || DIVIDERS.both,
        className
      )}
    >
      <span className="font-display font-bold text-lg sm:text-xl text-velvet-plum">{label}</span>
      <span className="font-display font-bold text-[32px] md:text-[36px] leading-none text-velvet-purple tabular-nums">
        {value}
      </span>
    </div>
  );
}
