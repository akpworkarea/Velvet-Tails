// Outlined brand-shaped image slot with paw fallback; props: { src, alt = '', icon = PawPrint, shape = 'arch', tone = 0, className = '', imgClassName = '' }.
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
  arch: 'rounded-t-full rounded-b-card',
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
  className = '',
  imgClassName = '',
}) {
  const [failed, setFailed] = useState(false);
  const Icon = icon;
  const hasImage = Boolean(src) && !failed;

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
          loading="lazy"
          decoding="async"
          onError={() => setFailed(true)}
          className={cn('absolute inset-0 w-full h-full object-cover', imgClassName)}
        />
      ) : (
        <div
          className="absolute inset-0 flex items-center justify-center"
          role={alt ? 'img' : undefined}
          aria-label={alt || undefined}
        >
          <Icon className="w-1/4 h-1/4 min-w-6 min-h-6 text-velvet-purple/45" strokeWidth={1.5} />
        </div>
      )}
    </div>
  );
}
