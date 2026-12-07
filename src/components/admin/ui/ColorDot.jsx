// 28px circular colour swatch with 1px plum border; props: { color, className = '' }.
import React from 'react';
import { cn } from '@/utils/cn';

export default function ColorDot({ color, className = '' }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'inline-block w-7 h-7 rounded-full border border-velvet-plum bg-velvet-lavender shrink-0',
        className
      )}
      style={color ? { backgroundColor: color } : undefined}
    />
  );
}
