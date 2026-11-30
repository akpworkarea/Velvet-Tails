// Single review item in MyReviewsPage; props: { review, statusInfo, onDelete }.
import React from 'react';
import { Link } from 'react-router-dom';
import { Stars } from '@/components/store/pdp/ReviewsSection';
import StickerCard from '@/components/store/ui/StickerCard';
import ImageFrame from '@/components/store/ui/ImageFrame';
import { formatDate } from '@/utils/formatters';
import { cn } from '@/utils/cn';
import { recipes } from '@/theme/recipes';

export default function ReviewRow({ review: r, statusInfo, onDelete }) {
  const [label, cls, glyph] = statusInfo;

  return (
    <StickerCard as="li" fill="white" shadow="sm" className="p-5 md:p-6 flex items-start gap-4">
      {r.product && (
        <Link
          to={`/products/${r.product.slug}`}
          className={cn('w-[60px] h-[60px] sm:w-[72px] sm:h-[72px] rounded-[20px] shrink-0 block', recipes.focusRing)}
        >
          <ImageFrame
            src={r.product.image}
            alt={r.product.title || ''}
            aspect="square"
            radius="sm"
            outlined
          />
        </Link>
      )}

      <div className="flex-1 min-w-0 space-y-2 text-sm">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <Stars value={r.rating} />
          <span
            className={cn(
              'inline-flex items-center gap-1.5 px-3 py-1 rounded-full border-2 text-xs font-body font-extrabold uppercase tracking-wider leading-none whitespace-nowrap',
              cls
            )}
          >
            <span aria-hidden="true">{glyph}</span>
            <span>{label}</span>
          </span>
        </div>

        {r.product && (
          <Link
            to={`/products/${r.product.slug}`}
            className={cn(
              'font-display font-semibold text-base sm:text-lg text-velvet-plum hover:text-velvet-purple inline-block rounded-md transition-colors',
              recipes.focusRing
            )}
          >
            {r.product.title}
          </Link>
        )}

        {r.title && <p className="font-bold text-velvet-ink">{r.title}</p>}
        <p className="text-sm text-velvet-muted whitespace-pre-line leading-relaxed">{r.body}</p>

        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 pt-1">
          <span className="text-xs font-semibold text-velvet-muted">{formatDate(r.createdAt)}</span>
          <div className="flex items-center gap-4">
            {r.product && (
              <Link
                to={`/products/${r.product.slug}#reviews`}
                className={cn(
                  'min-h-[44px] inline-flex items-center text-sm font-extrabold text-velvet-purple hover:text-velvet-plum underline underline-offset-4 rounded-lg px-1 transition-colors',
                  recipes.focusRing
                )}
              >
                Edit
              </Link>
            )}
            <button
              type="button"
              onClick={() => onDelete(r.id)}
              className={cn(
                'min-h-[44px] inline-flex items-center text-sm font-extrabold text-velvet-plum hover:text-velvet-purple underline underline-offset-4 rounded-lg px-1 transition-colors',
                recipes.focusRing
              )}
            >
              Delete
            </button>
          </div>
        </div>
      </div>
    </StickerCard>
  );
}
