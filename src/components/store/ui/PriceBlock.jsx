// Product price block using formatPrice for cards and PDP; props: { price, originalPrice, priceFrom, discountPercent, saveAmount, size = 'card', align = 'center', className = '' }.
import React from 'react';
import { formatPrice } from '@/utils/formatters';
import { cn } from '@/utils/cn';

export default function PriceBlock({
  price,
  originalPrice,
  priceFrom,
  discountPercent = 0,
  saveAmount = 0,
  size = 'card',
  align = 'center',
  className = '',
}) {
  const isPdp = size === 'pdp';
  const hasDiscount = isPdp
    ? (originalPrice || 0) > (price || 0)
    : (discountPercent || 0) > 0 && originalPrice > price;

  if (isPdp) {
    return (
      <div
        className={cn(
          'flex items-baseline flex-wrap gap-x-3 gap-y-1.5',
          align === 'left' ? 'justify-start' : 'justify-center',
          className
        )}
      >
        <span className="font-display font-bold text-[32px] md:text-[36px] lg:text-[38px] leading-none text-velvet-purple">
          {priceFrom ? `From ${formatPrice(priceFrom)}` : formatPrice(price)}
        </span>
        {hasDiscount && !priceFrom && (
          <>
            <span className="text-base sm:text-lg text-velvet-muted line-through font-semibold">
              {formatPrice(originalPrice)}
            </span>
            {saveAmount > 0 && (
              <span className="inline-flex items-center px-3 py-1 rounded-full bg-velvet-golden border-2 border-velvet-plum text-xs font-extrabold text-velvet-plum">
                Save {formatPrice(saveAmount)}
              </span>
            )}
          </>
        )}
      </div>
    );
  }

  return (
    <div
      className={cn(
        'flex flex-col sm:flex-row sm:flex-wrap sm:items-baseline gap-x-2 gap-y-0.5',
        align === 'left' ? 'items-start justify-start' : 'items-center justify-center',
        className
      )}
    >
      <span className="font-body font-extrabold text-base md:text-lg text-velvet-purple">
        {priceFrom ? `From ${formatPrice(priceFrom)}` : formatPrice(price)}
      </span>
      {hasDiscount && !priceFrom && (
        <span className="inline-flex items-center gap-1.5">
          <span className="text-sm text-velvet-muted line-through">
            {formatPrice(originalPrice)}
          </span>
          <span className="text-xs font-extrabold text-velvet-gold-ink">
            {discountPercent}% off
          </span>
        </span>
      )}
    </div>
  );
}
