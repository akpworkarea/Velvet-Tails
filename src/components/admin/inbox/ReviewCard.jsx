// Customer review moderation card with star rating, verified pill, formatted review content, and responsive action row; props: { review, busy = false, onApprove, onReject, onDelete }.
import React from 'react';
import { Check, X, Trash2 } from 'lucide-react';
import { formatDate } from '@/utils/formatters';
import { Stars } from '@/components/store/pdp/ReviewsSection';
import Card from '../ui/Card';
import Btn from '../ui/Btn';
import StatusPill from '../ui/StatusPill';
import { cn } from '@/utils/cn';

export default function ReviewCard({
  review,
  busy = false,
  onApprove,
  onReject,
  onDelete,
}) {
  const showApprove = review.status !== 'approved';
  const showReject = review.status !== 'rejected';
  const singlePrimary = showApprove !== showReject;

  return (
    <Card className="!p-5 space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Stars value={review.rating} />
        {review.verified && <StatusPill tone="good">Verified buyer</StatusPill>}
      </div>

      {review.title && (
        <h3 className="font-display font-semibold text-base leading-snug text-velvet-plum">
          {review.title}
        </h3>
      )}

      <p className="text-sm text-velvet-ink whitespace-pre-line leading-relaxed">
        {review.body}
      </p>

      <p className="text-[13px] text-velvet-muted">
        <span className="font-bold text-velvet-ink">{review.user?.name}</span>{' '}
        ({review.user?.email}) on{' '}
        <span className="font-bold text-velvet-ink">
          {review.product?.title || 'deleted product'}
        </span>{' '}
        · {formatDate(review.createdAt)}
        {review.variantLabel ? ` · ${review.variantLabel}` : ''}
      </p>

      <div className="grid grid-cols-2 gap-2 pt-2 md:flex md:flex-wrap md:items-center md:gap-2">
        {showApprove && (
          <Btn
            variant="primary"
            busy={busy}
            disabled={busy}
            onClick={() => onApprove(review)}
            className={cn(
              singlePrimary ? 'col-span-2 md:col-span-1' : '',
              'w-full md:w-auto'
            )}
          >
            <Check className="w-4 h-4" aria-hidden="true" />
            Approve
          </Btn>
        )}

        {showReject && (
          <Btn
            variant="outline"
            disabled={busy}
            onClick={() => onReject(review)}
            className={cn(
              singlePrimary ? 'col-span-2 md:col-span-1' : '',
              'w-full md:w-auto'
            )}
          >
            <X className="w-4 h-4" aria-hidden="true" />
            Reject
          </Btn>
        )}

        <Btn
          variant="dangerOutline"
          disabled={busy}
          onClick={() => onDelete(review)}
          className="col-span-2 md:col-span-1 w-full md:w-auto"
        >
          <Trash2 className="w-4 h-4" aria-hidden="true" />
          Delete
        </Btn>
      </div>
    </Card>
  );
}
