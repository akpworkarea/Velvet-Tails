// Outlined 60px rounded thumbnail with gold top-right quantity badge; props: { src, qty, alt = '', className = '' }.
import React, { useState } from 'react';
import { PawPrint } from 'lucide-react';
import { optimizeCloudinaryUrl } from '@/utils/cloudinary';
import { cn } from '@/utils/cn';

export default function ThumbBadge({ src, qty, alt = '', className = '' }) {
  const [failed, setFailed] = useState(false);
  const optimized = src ? optimizeCloudinaryUrl(src, 160) : '';
  const showImage = Boolean(optimized) && !failed;

  return (
    <span className={cn('relative w-[60px] h-[60px] shrink-0 inline-block', className)}>
      <span className="w-full h-full rounded-2xl border-2 border-velvet-plum bg-velvet-lavender overflow-hidden flex items-center justify-center">
        {showImage ? (
          <img
            src={optimized}
            alt={alt}
            loading="lazy"
            decoding="async"
            onError={() => setFailed(true)}
            className="w-full h-full object-cover"
          />
        ) : (
          <PawPrint className="w-6 h-6 text-velvet-purple/45" strokeWidth={1.75} aria-hidden="true" />
        )}
      </span>
      {qty != null && (
        <span
          aria-label={`Quantity ${qty}`}
          className="absolute -top-1.5 -right-1.5 min-w-[22px] h-[22px] px-1.5 rounded-full bg-velvet-golden border-2 border-velvet-plum text-velvet-plum font-display font-bold text-xs flex items-center justify-center tabular-nums leading-none"
        >
          {qty}
        </span>
      )}
    </span>
  );
}
