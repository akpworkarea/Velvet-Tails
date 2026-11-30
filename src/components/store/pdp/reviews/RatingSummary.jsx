// Reviews summary card with average score, interactive rating bars, and review CTA; props: { slug, sum, authed, elig, existing, activeRating, onToggleRating, onStartEdit }.
import React from 'react';
import { Link } from 'react-router-dom';
import StickerCard from '../../ui/StickerCard';
import Button from '../../ui/Button';
import RatingBar from './RatingBar';
import Stars from './Stars';
import { cn } from '@/utils/cn';
import { recipes } from '@/theme/recipes';

export default function RatingSummary({
  slug,
  sum,
  authed,
  elig,
  existing,
  activeRating,
  onToggleRating,
  onStartEdit,
}) {
  return (
    <StickerCard fill="white" shadow="md" className="lg:col-span-4 p-6 space-y-5 self-start">
      {sum?.count > 0 ? (
        <div className="flex flex-col md:flex-row lg:flex-col gap-5 md:items-center lg:items-stretch">
          <div className="flex items-end md:flex-col md:items-start lg:flex-row lg:items-end gap-3 shrink-0">
            <span className="font-display font-bold text-5xl text-velvet-purple leading-none">
              {sum.average.toFixed(1)}
            </span>
            <div className="pb-1 space-y-1">
              <Stars value={sum.average} />
              <p className="text-sm font-semibold text-velvet-muted">
                {sum.count} review{sum.count > 1 ? 's' : ''}
              </p>
            </div>
          </div>

          <ul className="flex-1 space-y-1">
            {[5, 4, 3, 2, 1].map((n) => (
              <li key={n}>
                <RatingBar
                  star={n}
                  count={sum.breakdown?.[n]?.count || 0}
                  percent={sum.breakdown?.[n]?.percent || 0}
                  active={activeRating === String(n)}
                  onClick={() => onToggleRating(String(n))}
                />
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <p className="text-sm md:text-base text-velvet-muted font-semibold">
          No reviews yet. Be the first to share your experience.
        </p>
      )}

      {!authed ? (
        <Link
          to="/login"
          state={{ from: { pathname: `/products/${slug}`, search: '' } }}
          className={cn(
            'w-full inline-flex items-center justify-center rounded-full font-body font-extrabold uppercase tracking-wider text-xs sm:text-sm px-6 py-3 min-h-[48px] bg-white hover:bg-velvet-lavender text-velvet-plum border-3 border-velvet-plum shadow-sticker-sm text-center',
            recipes.stickerInteractive,
            recipes.focusRing
          )}
        >
          Sign in to review
        </Link>
      ) : elig.data?.canReview ? (
        <Button type="button" variant="primary" size="md" onClick={onStartEdit} className="w-full">
          Write a review
        </Button>
      ) : elig.data?.reason === 'already_reviewed' ? (
        <Button
          type="button"
          variant="outline"
          size="md"
          onClick={onStartEdit}
          disabled={!existing.data}
          className="w-full"
        >
          Edit your review{elig.data.status === 'pending' ? ' (awaiting approval)' : ''}
        </Button>
      ) : elig.data?.reason === 'not_purchased' ? (
        <p className="text-xs font-semibold text-velvet-muted text-center">
          Only buyers who received this product can review it.
        </p>
      ) : null}
    </StickerCard>
  );
}
