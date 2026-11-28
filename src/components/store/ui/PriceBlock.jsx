// Product price block using formatPrice with optional From prefix and strikethrough; props: { price, originalPrice, priceFrom, discountPercent, align = 'center', className = '' }.
import React from 'react';
import { formatPrice } from '@/utils/formatters';
import { cn } from '@/utils/cn';

export default function PriceBlock({
  price,
  originalPrice,
  priceFrom,
  discountPercent = 0,
  align = 'center',
  className = '',
}) {
  const hasDiscount = (discountPercent || 0) > 0 && originalPrice > price;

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
