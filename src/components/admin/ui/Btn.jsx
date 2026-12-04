// Plum Console button supporting primary, outline, ghost, danger, and dangerOutline variants; props: { variant = 'primary', size = 'md', busy = false, className = '', children, ...rest }.
import React, { forwardRef } from 'react';
import { cn } from '@/utils/cn';

const VARIANTS = {
  primary: 'bg-velvet-purple hover:bg-velvet-purple-dark text-white border border-velvet-purple',
  outline: 'bg-white border border-velvet-purple text-velvet-purple hover:bg-velvet-lavender',
  ghost: 'border border-transparent text-velvet-muted hover:text-velvet-plum hover:bg-velvet-lavender',
  danger: 'bg-velvet-plum hover:bg-velvet-plum-soft text-white border border-velvet-plum',
  dangerOutline: 'bg-white border border-velvet-plum text-velvet-plum hover:bg-velvet-lavender',
};

const SIZES = {
  sm: 'min-h-console-touch md:min-h-console-control-sm px-3 py-1.5 text-xs',
  md: 'min-h-console-touch md:min-h-console-control px-4 py-2 text-[13.5px]',
};

const Btn = forwardRef(function Btn(
  { variant = 'primary', size = 'md', busy = false, className = '', children, disabled, ...rest },
  ref
) {
  return (
    <button
      ref={ref}
      type="button"
      {...rest}
      disabled={busy || disabled}
      className={cn(
        'inline-flex items-center justify-center gap-2 rounded-console font-extrabold leading-none whitespace-nowrap transition-colors duration-fast focus-visible:outline-none focus-visible:border-velvet-purple focus-visible:ring-2 focus-visible:ring-velvet-purple/20 disabled:opacity-50 disabled:cursor-not-allowed',
        SIZES[size] || SIZES.md,
        VARIANTS[variant] || VARIANTS.primary,
        className
      )}
    >
      {busy && (
        <span
          aria-hidden="true"
          className="w-4 h-4 rounded-full border-2 border-current border-t-transparent motion-safe:animate-spin motion-reduce:animate-none shrink-0"
        />
      )}
      {children}
    </button>
  );
});

export default Btn;
