// Tag-shaped product grid skeleton; props: { count = 8 }.
import React from 'react';

export default function ProductSkeleton({ count = 8 }) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
      {[...Array(count)].map((_, i) => (
        <div
          key={i}
          className="bg-white rounded-tag-sm md:rounded-tag border-3 border-velvet-plum shadow-sticker-sm p-3.5 space-y-3 animate-pulse flex flex-col items-center"
        >
          <div className="w-5 h-5 rounded-full border-3 border-velvet-plum bg-velvet-page" />
          <div className="aspect-square w-full bg-velvet-lavender rounded-[20px] border-2 border-velvet-plum/30" />
          <div className="h-4 bg-velvet-lavender-deep/70 rounded-full w-3/4" />
          <div className="h-3 bg-velvet-lavender rounded-full w-1/2" />
          <div className="h-5 bg-velvet-lavender-deep/70 rounded-full w-1/3" />
          <div className="h-11 bg-velvet-lavender rounded-full w-full" />
        </div>
      ))}
    </div>
  );
}