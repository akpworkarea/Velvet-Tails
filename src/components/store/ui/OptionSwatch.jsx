// Selectable colour swatch circle (with text fallback and sold-out diagonal strike); props: { label, hex, selected = false, active = false, soldOut = false, disabled = false, count, size = 'md', onClick, title, className = '', ...rest }.
import React from 'react';
import { cn } from '@/utils/cn';
import { recipes } from '@/theme/recipes';

export default function OptionSwatch({
  label,
  hex,
  selected = false,
  active = false,
  soldOut = false,
  disabled = false,
  count,
  size = 'md',
  onClick,
  title,
  className = '',
  ...rest
}) {
  const isSelected = selected || active;
  const isSm = size === 'sm';
  const dimCls = hex
    ? isSm
      ? 'w-8 h-8 min-w-[32px]'
      : 'w-11 h-11 lg:w-10 lg:h-10'
    : isSm
      ? 'min-w-8 h-8 px-3 bg-velvet-lavender text-velvet-plum'
      : 'min-w-[44px] h-11 lg:h-10 px-3.5 bg-velvet-lavender text-velvet-plum';

  return (
    <button
      type="button"
      disabled={disabled}
      title={title ?? (count != null ? `${label} (${count})` : `${label}${soldOut ? ' – sold out' : ''}`)}
      aria-label={rest['aria-label'] || (isSm ? `Colour ${label}` : `${label}${soldOut ? ', sold out' : ''}`)}
      aria-pressed={!!isSelected}
      onClick={onClick}
      className={cn(
        'relative rounded-full border-3 border-velvet-plum flex items-center justify-center text-xs font-bold capitalize transition-transform duration-fast overflow-hidden',
        recipes.focusRing,
        dimCls,
        isSelected
          ? 'ring-2 ring-velvet-golden ring-offset-2 ring-offset-white scale-105'
          : 'hover:scale-105',
        soldOut && 'opacity-60',
        disabled && 'opacity-35 cursor-not-allowed hover:scale-100',
        className
      )}
      style={hex ? { backgroundColor: hex } : undefined}
    >
      {!hex && label}
      {soldOut && (
        <span aria-hidden="true" className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <span className="block w-[85%] h-[2.5px] bg-velvet-plum rotate-45 rounded-full" />
        </span>
      )}
    </button>
  );
}
