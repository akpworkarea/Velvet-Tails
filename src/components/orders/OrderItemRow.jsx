// Single purchased item row inside OrderDetails; props: { item }.
import React from 'react';
import { Link } from 'react-router-dom';
import ImageFrame from '@/components/store/ui/ImageFrame';
import { formatPrice } from '@/utils/formatters';
import { cn } from '@/utils/cn';
import { recipes } from '@/theme/recipes';

export default function OrderItemRow({ item }) {
  const unitPrice = (item.price || 0) + (item.personalizationFee || 0);
  const lineTotal = unitPrice * (item.qty || 1);

  return (
    <li className="flex items-start sm:items-center gap-3.5 sm:gap-4">
      <Link
        to={`/products/${item.slug || item.productId}`}
        className={cn('w-[60px] h-[60px] sm:w-[68px] sm:h-[68px] rounded-[20px] shrink-0 block', recipes.focusRing)}
      >
        <ImageFrame
          src={item.image}
          alt={item.title || ''}
          aspect="square"
          radius="sm"
          outlined
        />
      </Link>

      <div className="flex-1 min-w-0 space-y-0.5">
        <h3 className="font-display font-semibold text-base text-velvet-plum leading-snug">
          {item.title}
        </h3>
        {item.variantLabel && (
          <p className="text-xs font-medium text-velvet-muted">{item.variantLabel}</p>
        )}
        {item.personalization?.lines?.length > 0 && (
          <p className="text-xs font-bold text-velvet-purple">
            Engraving: “{item.personalization.lines.join(' • ')}”
          </p>
        )}
        <p className="text-xs font-semibold text-velvet-muted">
          Qty {item.qty} × {formatPrice(unitPrice)}
        </p>
      </div>

      <div className="font-display font-bold text-base sm:text-lg text-velvet-plum tabular-nums shrink-0">
        {formatPrice(lineTotal)}
      </div>
    </li>
  );
}
