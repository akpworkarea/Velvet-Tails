// Tag Shop route-suspense loading spinner with reduced-motion fallback; props: { className = '' }.
import React from 'react';
import { cn } from '@/utils/cn';

export default function LoadingSpinner({ className = '' }) {
  return (
    <div
      className={cn('flex flex-col items-center justify-center min-h-[60vh] gap-3', className)}
      role="status"
      aria-label="Loading"
    >
      <div
        aria-hidden="true"
        className="w-12 h-12 rounded-full border-4 border-velvet-lavender-deep border-t-velvet-purple motion-safe:animate-spin"
      />
      <span className="sr-only">Loading...</span>
    </div>
  );
}
