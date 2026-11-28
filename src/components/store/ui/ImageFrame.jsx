// Lazy-loaded rounded image frame with CSS paw-print SVG fallback; props: { src, alt = '', aspect = 'square', radius = 'md', priority = false, outlined = false, className = '', imgClassName = '' }.
import React, { useState } from 'react';
import { PawPrint } from 'lucide-react';
import { cn } from '@/utils/cn';

const ASPECTS = {
  square: 'aspect-square',
  '4/3': 'aspect-4/3',
  '4/5': 'aspect-4/5',
  '5/4': 'aspect-5/4',
  '16/10': 'aspect-16/10',
};

const RADII = {
  sm: 'rounded-[20px]',
  md: 'rounded-[24px]',
  lg: 'rounded-[32px]',
  full: 'rounded-full',
};

export default function ImageFrame({
  src,
  alt = '',
  aspect = 'square',
  radius = 'md',
  priority = false,
  outlined = false,
  className = '',
  imgClassName = '',
}) {
  const [failed, setFailed] = useState(false);
  const showImage = Boolean(src) && !failed;

  return (
    <div
      className={cn(
        'relative overflow-hidden bg-velvet-lavender',
        ASPECTS[aspect] || ASPECTS.square,
        RADII[radius] || RADII.md,
        outlined && 'border-3 border-velvet-plum',
        className
      )}
    >
      {showImage ? (
        <img
          src={src}
          alt={alt}
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
          fetchPriority={priority ? 'high' : undefined}
          onError={() => setFailed(true)}
          className={cn('w-full h-full object-cover', imgClassName)}
        />
      ) : (
        <div
          className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-velvet-lavender text-velvet-purple/45"
          role={alt ? 'img' : undefined}
          aria-label={alt || undefined}
        >
          <PawPrint className="w-1/4 h-1/4 min-w-8 min-h-8" strokeWidth={1.75} />
        </div>
      )}
    </div>
  );
}
