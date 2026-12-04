// Centered 32px loading ring in lavender-deep track and purple arc; props: { className = '' }.
import React from 'react';
import { cn } from '@/utils/cn';

export default function Spinner({ className = '' }) {
  return (
    <div className={cn('flex justify-center py-16', className)} role="status" aria-label="Loading">
      <div
        aria-hidden="true"
        className="w-8 h-8 rounded-full border-[3px] border-velvet-lavender-deep border-t-velvet-purple motion-safe:animate-spin motion-reduce:animate-none"
      />
      <span className="sr-only">Loading...</span>
    </div>
  );
}
