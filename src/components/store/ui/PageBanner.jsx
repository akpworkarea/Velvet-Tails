// Reusable Tag Shop header card for Category and Collection browse pages; props: { eyebrow, badge, title, accent, description, count, image, imageAlt = '', loading = false, className = '' }.
import React, { useState } from 'react';
import { Sparkles } from 'lucide-react';
import StickerCard from './StickerCard';
import Skeleton from './Skeleton';
import { cn } from '@/utils/cn';

export default function PageBanner({
  eyebrow,
  badge,
  title,
  accent,
  description,
  count,
  image,
  imageAlt = '',
  loading = false,
  className = '',
}) {
  const [failedSrc, setFailedSrc] = useState(null);
  const showImage = Boolean(image) && failedSrc !== image;

  return (
    <StickerCard
      fill="lavenderDeep"
      shadow="lg"
      aria-busy={loading || undefined}
      className={cn('rounded-[36px] overflow-hidden', className)}
    >
      <div className={cn('grid grid-cols-1 items-stretch', showImage && 'md:grid-cols-2')}>
        <div className="p-6 sm:p-8 md:p-10 lg:p-12 flex flex-col justify-center space-y-4 text-center md:text-left">
          {(eyebrow || badge) && (
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-2.5">
              {eyebrow && (
                <span className="inline-flex items-center px-3.5 py-1 rounded-full bg-white border-2 border-velvet-plum text-xs font-extrabold uppercase tracking-[0.14em] text-velvet-gold-ink shadow-sticker-sm">
                  {eyebrow}
                </span>
              )}
              {badge && (
                <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-velvet-purple text-white border-2 border-velvet-plum text-xs font-extrabold uppercase tracking-wider shadow-sticker-sm">
                  <Sparkles className="w-3.5 h-3.5 text-velvet-golden shrink-0" />
                  <span>{badge}</span>
                </span>
              )}
            </div>
          )}

          {loading ? (
            <Skeleton className="h-11 sm:h-12 w-64 max-w-full mx-auto md:mx-0" />
          ) : (
            <h1 className="font-display font-semibold text-velvet-plum leading-[1.08] text-[34px] md:text-[42px] lg:text-[52px]">
              {title}
              {accent && (
                <>
                  {' '}
                  <span className="inline-block bg-velvet-golden text-velvet-plum px-3 py-0.5 rounded-2xl border-2 border-velvet-plum -rotate-1">
                    {accent}
                  </span>
                </>
              )}
            </h1>
          )}

          {loading ? (
            <Skeleton className="h-5 w-80 max-w-full mx-auto md:mx-0" />
          ) : (
            description && (
              <p className="text-sm sm:text-base text-velvet-ink/85 leading-relaxed max-w-[520px] mx-auto md:mx-0">
                {description}
              </p>
            )
          )}

          {!loading && count != null && (
            <div className="pt-0.5 flex justify-center md:justify-start">
              <span className="inline-flex items-center px-3.5 py-1 rounded-full bg-white border-2 border-velvet-plum text-xs font-extrabold uppercase tracking-wider text-velvet-plum shadow-sticker-sm">
                {count} pieces
              </span>
            </div>
          )}
        </div>

        {showImage && (
          <div className="h-[200px] md:h-full md:min-h-[300px] border-t-3 md:border-t-0 md:border-l-3 border-velvet-plum bg-velvet-lavender overflow-hidden">
            <img
              src={image}
              alt={imageAlt}
              loading="eager"
              fetchPriority="high"
              decoding="async"
              onError={() => setFailedSrc(image)}
              className="w-full h-full object-cover"
            />
          </div>
        )}
      </div>
    </StickerCard>
  );
}
