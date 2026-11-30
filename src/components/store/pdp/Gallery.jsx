// Tag Shop product gallery with framed square showcase, ProductBadge, and thumbnail strip; props: { images = [], index, onSelect, alt, badge, children }.
import React from 'react';
import { optimizeCloudinaryUrl } from '@/utils/cloudinary.js';
import ProductBadge from '../ui/ProductBadge';
import { cn } from '@/utils/cn';
import { recipes } from '@/theme/recipes';

const FALLBACK = '/logo/215344079_padded_logo.png';
const big = (u) => (u ? optimizeCloudinaryUrl(u, 900) : FALLBACK);
const thumb = (u) => (u ? optimizeCloudinaryUrl(u, 160) : FALLBACK);

const BADGE_VARIANT = {
  'Sold out': 'soldOut',
  Bestseller: 'bestseller',
  New: 'new',
};

export default function Gallery({ images = [], index, onSelect, alt, badge, children }) {
  const list = images.length ? images : [{ url: null }];
  const safeIndex = Math.min(index, list.length - 1);
  const current = list[safeIndex];
  const badgeVariant = BADGE_VARIANT[badge] || 'free';

  return (
    <div className="space-y-4">
      <div className="bg-white border-3 border-velvet-plum rounded-[28px] md:rounded-[36px] p-2.5 md:p-3.5 shadow-sticker-sm md:shadow-sticker-lg">
        <div className="relative aspect-square rounded-[20px] md:rounded-[26px] overflow-hidden bg-velvet-lavender border-2 border-velvet-plum">
          <img
            key={current.url || safeIndex}
            src={big(current.url)}
            alt={alt}
            fetchPriority="high"
            decoding="async"
            className="w-full h-full object-cover motion-safe:animate-opacityIn"
            onError={(e) => {
              e.currentTarget.src = FALLBACK;
              e.currentTarget.className = 'w-full h-full object-contain p-12 opacity-60';
            }}
          />

          {badge && (
            <ProductBadge
              text={badge}
              variant={badgeVariant}
              className="absolute top-3 left-3 sm:top-4 sm:left-4"
            />
          )}

          {children}
        </div>
      </div>

      {list.length > 1 && (
        <ul className="flex gap-3 overflow-x-auto no-scrollbar py-1 px-0.5" aria-label="Product images">
          {list.map((img, i) => {
            const active = i === safeIndex;
            return (
              <li key={img.publicId || i} className="shrink-0">
                <button
                  type="button"
                  onClick={() => onSelect(i)}
                  aria-label={`Show image ${i + 1}`}
                  aria-current={active || undefined}
                  className={cn(
                    'w-16 h-16 md:w-[72px] md:h-[72px] lg:w-20 lg:h-20 rounded-2xl overflow-hidden border-3 border-velvet-plum bg-velvet-lavender transition-opacity duration-fast',
                    recipes.focusRing,
                    active
                      ? 'ring-2 ring-velvet-golden ring-offset-2 ring-offset-white opacity-100'
                      : 'opacity-80 hover:opacity-100'
                  )}
                >
                  <img
                    src={thumb(img.url)}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.currentTarget.src = FALLBACK;
                      e.currentTarget.className = 'w-full h-full object-contain p-3 opacity-60';
                    }}
                  />
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
