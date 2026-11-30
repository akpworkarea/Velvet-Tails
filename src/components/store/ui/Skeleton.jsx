// Tag Shop loading placeholder block; props: { className = '', rounded = 'rounded-2xl' }.
import React from 'react';
import { cn } from '@/utils/cn';

export default function Skeleton({ className = '', rounded = 'rounded-2xl' }) {
  return (
    <div
      className={cn(
        'bg-velvet-lavender-deep/70 border-2 border-velvet-plum/20 animate-pulse motion-reduce:animate-none',
        rounded,
        className
      )}
      aria-hidden="true"
    />
  );
}
