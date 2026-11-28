// Chunky Tag Shop pill button with plum outline; props: { children, variant = 'primary', size = 'md', className = '', disabled = false, type = 'button', onClick, ...props }.
import React from 'react';
import { cn } from '@/utils/cn';
import { recipes } from '@/theme/recipes';

const VARIANTS = {
  primary:
    'bg-velvet-purple hover:bg-velvet-purple-dark text-white border-3 border-velvet-plum shadow-sticker-sm',
  secondary:
    'bg-white hover:bg-velvet-lavender text-velvet-plum border-3 border-velvet-plum shadow-sticker-sm',
  outline:
    'bg-white hover:bg-velvet-lavender text-velvet-plum border-3 border-velvet-plum shadow-sticker-sm',
  gold:
    'bg-velvet-golden hover:bg-velvet-golden-dark text-velvet-plum border-3 border-velvet-plum shadow-sticker-sm',
  onDark:
    'bg-velvet-golden hover:bg-velvet-golden-dark text-velvet-plum border-3 border-velvet-plum shadow-sticker-sm',
  ghost:
    'bg-transparent text-velvet-purple hover:bg-velvet-lavender border-3 border-transparent',
};

const SIZES = {
  sm: 'text-xs px-4 py-2 min-h-[44px]',
  md: 'text-[15px] md:text-base px-6 py-3 min-h-[48px]',
  lg: 'text-[15px] md:text-base px-7 py-3 min-h-[48px]',
};

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  disabled = false,
  type = 'button',
  onClick,
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      className={cn(
        'inline-flex items-center justify-center gap-2 rounded-full font-body font-extrabold uppercase tracking-wider',
        recipes.stickerInteractive,
        recipes.focusRing,
        'disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none',
        VARIANTS[variant] || VARIANTS.primary,
        SIZES[size] || SIZES.md,
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}
