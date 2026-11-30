// Tag-shaped product grid skeleton matching hanging card spacing; props: { count = 8, gridClass }.
import React from 'react';
import { cn } from '@/utils/cn';

const DEFAULT_GRID =
  'grid-cols-2 md:grid-cols-3 gap-x-3 gap-y-[18px] md:gap-x-[18px] md:gap-y-6 lg:gap-[26px]';

export default function ProductSkeleton({ count = 8, gridClass = DEFAULT_GRID }) {
  return (
    <div className={cn('grid', gridClass)}>
      {[...Array(count)].map((_, i) => (
        <div
          key={i}
          className="relative bg-white rounded-card border-3 border-velvet-plum shadow-sticker-sm pt-9 md:pt-[46px] px-3 pb-3.5 sm:px-3.5 sm:pb-4 space-y-3 animate-pulse motion-reduce:animate-none flex flex-col items-center"
        >
          <div className="w-4 h-4 md:w-5 md:h-5 rounded-full border-3 border-velvet-plum bg-velvet-page absolute top-3 left-1/2 -translate-x-1/2" />
          <div className="aspect-square w-full bg-velvet-lavender rounded-[16px] md:rounded-[20px] border-2 border-velvet-plum/30" />
          <div className="h-4 bg-velvet-lavender-deep/70 rounded-full w-3/4" />
          <div className="h-3 bg-velvet-lavender rounded-full w-1/2" />
          <div className="h-5 bg-velvet-lavender-deep/70 rounded-full w-1/3" />
          <div className="h-12 bg-velvet-lavender rounded-full w-full" />
        </div>
      ))}
    </div>
  );
}