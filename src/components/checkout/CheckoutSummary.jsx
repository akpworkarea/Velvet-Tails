// Order summary body: cart lines + the SERVER quote (POST /api/orders/quote); props: { items, breakdown, discountCode, loading }.
import React from 'react';
import { ShieldCheck } from 'lucide-react';
import { formatPrice } from '@/utils/formatters';
import { RETURN_DAYS } from '@/config/storeRules';
import { cn } from '@/utils/cn';
import ThumbBadge from '@/components/store/ui/ThumbBadge';
import SummaryRow from '@/components/store/ui/SummaryRow';
import TotalRow from '@/components/store/ui/TotalRow';
import Skeleton from '@/components/store/ui/Skeleton';

export default function CheckoutSummary({ items, breakdown, discountCode, loading }) {
  const b = breakdown;

  return (
    <div className="space-y-5 font-body">
      <ul className="space-y-3.5 max-h-72 overflow-y-auto pt-2 pr-2 pb-4 border-b-2 border-dashed border-velvet-plum">
        {items.map((l) => (
          <li key={l.id} className="flex items-center gap-3.5 text-sm">
            <ThumbBadge src={l.image} qty={l.qty} alt="" />
            <span className="flex-1 min-w-0">
              <span className="block font-display font-semibold text-sm sm:text-base text-velvet-plum line-clamp-2 leading-snug">
                {l.title}
              </span>
              {(l.variantLabel || l.personalization) && (
                <span className="block text-xs text-velvet-muted truncate mt-0.5">
                  {[l.variantLabel, l.personalization && `Engraving: ${l.personalization.text}`].filter(Boolean).join(' · ')}
                </span>
              )}
            </span>
            <span className="font-display font-bold text-sm sm:text-base text-velvet-plum tabular-nums shrink-0">
              {formatPrice(l.lineTotal)}
            </span>
          </li>
        ))}
      </ul>

      <dl className={cn('space-y-2.5 transition-opacity', loading && 'opacity-50')} aria-busy={loading}>
        {b ? (
          <>
            <SummaryRow label="Subtotal" value={formatPrice(b.subtotal)} />
            {b.discount > 0 && (
              <SummaryRow
                tone="discount"
                label={`Discount${discountCode ? ` (${discountCode})` : ''}`}
                value={formatPrice(b.discount)}
              />
            )}
            <SummaryRow
              tone={b.shippingCost === 0 ? 'free' : 'normal'}
              label="Shipping"
              value={b.shippingCost === 0 ? 'Free' : formatPrice(b.shippingCost)}
            />
            <SummaryRow label="Tax" value={formatPrice(b.tax)} />
          </>
        ) : (
          <div className="space-y-2.5" role="status" aria-label="Calculating your total">
            <Skeleton className="h-5 w-full" rounded="rounded-full" />
            <Skeleton className="h-5 w-4/5" rounded="rounded-full" />
            <Skeleton className="h-5 w-2/3" rounded="rounded-full" />
          </div>
        )}
      </dl>

      <TotalRow label="Total" value={b ? formatPrice(b.total) : '—'} divider="both" />

      <p className="text-xs text-velvet-muted font-semibold flex items-center justify-center gap-2 text-center">
        <ShieldCheck className="w-4 h-4 text-velvet-plum shrink-0" aria-hidden="true" />
        <span>Secure payment via PayU • {RETURN_DAYS}-day returns</span>
      </p>
    </div>
  );
}
