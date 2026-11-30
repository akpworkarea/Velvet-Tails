// Accessible Tag Shop progress bar using scaleX transform; props: { value = 0, max = 100, complete = false, label, className = '' }.
import React from 'react';
import { cn } from '@/utils/cn';

export default function ProgressTrack({ value = 0, max = 100, complete = false, label, className = '' }) {
  const numeric = Number(value) || 0;
  const clamped = Math.max(0, Math.min(max || 100, numeric));
  const scale = max > 0 ? clamped / max : 0;

  return (
    <div
      role="progressbar"
      aria-valuenow={numeric}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-label={label}
      className={cn(
        'h-[18px] w-full rounded-full border-3 border-velvet-plum bg-velvet-lavender overflow-hidden',
        className
      )}
    >
      <div
        className={cn(
          'h-full w-full origin-left rounded-full motion-safe:transition-transform duration-500 ease-out',
          complete ? 'bg-velvet-golden' : 'bg-velvet-purple'
        )}
        style={{ transform: `scaleX(${scale})` }}
      />
    </div>
  );
}
