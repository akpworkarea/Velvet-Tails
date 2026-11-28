// Loading placeholder block; props: { className = '', rounded = 'rounded-2xl' }.
import React from 'react';
import { cn } from '@/utils/cn';

export default function Skeleton({ className = '', rounded = 'rounded-2xl' }) {
  return (
    <div
      className={cn('bg-velvet-lavender-deep/60 border-2 border-velvet-line animate-pulse', rounded, className)}
      aria-hidden="true"
    />
  );
}
