// Small round pill counter badge for cart bag and wishlist header icons; props: { count, max = 99, className = '' }.
import React from 'react';
import { cn } from '@/utils/cn';

export default function CountBadge({ count, max = 99, className = '' }) {
  if (!count || count <= 0) return null;

  return (
    <span
      className={cn(
        'min-w-[20px] h-5 px-1 rounded-full bg-velvet-purple text-white border-2 border-velvet-plum text-[11px] leading-none font-extrabold inline-flex items-center justify-center pointer-events-none',
        className
      )}
    >
      {count > max ? `${max}+` : count}
    </span>
  );
}
