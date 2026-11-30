// Outlined Tag Shop image frame with paw fallback; props: { src, alt = '', icon = PawPrint, shape = 'arch', tone = 0, priority = false, className = '', imgClassName = '' }.
import React, { useState } from 'react';
import { PawPrint } from 'lucide-react';
import { cn } from '@/utils/cn';

const TONES = [
  'bg-velvet-lavender',
  'bg-velvet-cream',
  'bg-velvet-lavender-deep',
  'bg-white',
];

const SHAPES = {
  arch: 'rounded-[24px] md:rounded-card',
  circle: 'rounded-full',
  rounded: 'rounded-2xl',
  card: 'rounded-card',
};

export default function ArchImage({
  src,
  alt = '',
  icon = PawPrint,
  shape = 'arch',
  tone = 0,
  priority = false,
  className = '',
  imgClassName = '',
}) {
  const [failedSrc, setFailedSrc] = useState(null);
  const Icon = icon;
  const hasImage = Boolean(src) && failedSrc !== src;

  return (
    <div
      className={cn(
        'relative overflow-hidden border-3 border-velvet-plum',
        SHAPES[shape] || SHAPES.arch,
        TONES[tone % TONES.length],
        className
      )}
    >
      {hasImage ? (
        <img
          src={src}
          alt={alt}
          loading={priority ? 'eager' : 'lazy'}
          fetchPriority={priority ? 'high' : undefined}
          decoding="async"
          onError={() => setFailedSrc(src)}
          className={cn('absolute inset-0 w-full h-full object-cover', imgClassName)}
        />
      ) : (
        <div
          className="absolute inset-0 flex items-center justify-center text-velvet-purple/45"
          role={alt ? 'img' : undefined}
          aria-label={alt || undefined}
        >
          <Icon className="w-1/4 h-1/4 min-w-7 min-h-7" strokeWidth={1.75} />
        </div>
      )}
    </div>
  );
}
