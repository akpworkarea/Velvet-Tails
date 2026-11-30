// Single waitlist alert row in WaitlistPage; props: { item, onRemove }.
import React from 'react';
import { Link } from 'react-router-dom';
import StickerCard from '@/components/store/ui/StickerCard';
import ImageFrame from '@/components/store/ui/ImageFrame';
import Badge from '@/components/store/ui/Badge';
import Button from '@/components/store/ui/Button';
import { formatDate } from '@/utils/formatters';
import { cn } from '@/utils/cn';
import { recipes } from '@/theme/recipes';

export default function WaitlistRow({ item: i, onRemove }) {
  const inStock = Boolean(i.inStockNow && i.product);

  return (
    <StickerCard
      as="li"
      fill="white"
      shadow="sm"
      className="p-4 sm:p-5 flex flex-wrap sm:flex-nowrap items-center gap-4"
    >
      <div className="w-[60px] h-[60px] shrink-0">
        <ImageFrame
          src={i.product?.image}
          alt={i.product?.title || ''}
          aspect="square"
          radius="sm"
          outlined
        />
      </div>

      <div className="flex-1 min-w-[160px] space-y-0.5">
        <p className="font-display font-semibold text-base text-velvet-plum truncate">
          {i.product?.title || 'Product no longer available'}
        </p>
        {i.variantLabel && <p className="text-xs font-medium text-velvet-muted">{i.variantLabel}</p>}
        <p className="text-xs font-semibold text-velvet-muted">Joined {formatDate(i.joinedAt)}</p>
      </div>

      <div className="w-full sm:w-auto flex flex-wrap items-center justify-between sm:justify-end gap-3 pt-3 sm:pt-0 border-t-2 border-dashed border-velvet-lavender-deep sm:border-t-0 shrink-0">
        {inStock && (
          <div className="flex flex-wrap items-center gap-2.5">
            <Badge variant="gold">Back in stock</Badge>
            <Link to={`/products/${i.product.slug}`} className="inline-block">
              <Button size="sm" className="min-h-[44px] px-5">
                In stock · Buy
              </Button>
            </Link>
          </div>
        )}

        <button
          type="button"
          onClick={() => onRemove(i.id)}
          className={cn(
            'min-h-[44px] inline-flex items-center text-sm font-extrabold text-velvet-plum hover:text-velvet-purple underline underline-offset-4 rounded-lg px-1 ml-auto sm:ml-0 transition-colors',
            recipes.focusRing
          )}
        >
          Remove
        </button>
      </div>
    </StickerCard>
  );
}
