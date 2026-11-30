// Selectable option pill with selected, disabled, and sold-out states; props: { label, selected = false, active = false, disabled = false, soldOut = false, count, size = 'md', onClick, title, className = '' }.
import React from 'react';
import { cn } from '@/utils/cn';
import { recipes } from '@/theme/recipes';

export default function OptionPill({
  label,
  selected = false,
  active = false,
  disabled = false,
  soldOut = false,
  count,
  size = 'md',
  onClick,
  title,
  className = '',
}) {
  const isSelected = selected || active;
  const sizeCls =
    size === 'sm'
      ? 'px-3.5 py-1.5 min-h-[44px] lg:min-h-[36px] text-xs capitalize'
      : 'min-w-[48px] min-h-[44px] px-4 py-2 text-xs sm:text-sm';

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      title={title}
      aria-pressed={!!isSelected}
      className={cn(
        'inline-flex items-center justify-center gap-1 rounded-full border-3 border-velvet-plum font-body font-extrabold transition-colors duration-fast',
        !disabled && recipes.stickerInteractive,
        recipes.focusRing,
        sizeCls,
        isSelected
          ? 'bg-velvet-purple text-white shadow-sticker-sm'
          : 'bg-white text-velvet-plum hover:bg-velvet-lavender',
        soldOut && !disabled && 'line-through border-dashed opacity-75',
        disabled && 'opacity-35 cursor-not-allowed hover:bg-white shadow-none',
        className
      )}
    >
      <span>{label}</span>
      {count != null && (
        <span className={cn('text-xs font-bold', isSelected ? 'text-velvet-golden' : 'text-velvet-muted')}>
          ({count})
        </span>
      )}
    </button>
  );
}
