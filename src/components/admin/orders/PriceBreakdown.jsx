// Order price breakdown card with subtotal, plum bold minus discount, tax, shipping, and Fredoka 22px total; props: { order }.
import React from 'react';
import Card from '../ui/Card';
import { formatPrice } from '@/utils/formatters';

export default function PriceBreakdown({ order }) {
  return (
    <Card className="p-5">
      <h2 className="font-display font-semibold text-[17px] text-velvet-plum mb-3">
        Price Details
      </h2>
      <dl className="space-y-2 text-[13px]">
        <div className="flex justify-between gap-4">
          <dt className="text-velvet-muted">Subtotal</dt>
          <dd className="text-velvet-ink font-semibold tabular-nums">
            {formatPrice(order.subtotal)}
          </dd>
        </div>

        {order.discount > 0 && (
          <div className="flex justify-between gap-4">
            <dt className="text-velvet-muted">Discount</dt>
            <dd className="text-velvet-plum font-bold tabular-nums">
              -{formatPrice(order.discount)}
            </dd>
          </div>
        )}

        <div className="flex justify-between gap-4">
          <dt className="text-velvet-muted">Tax</dt>
          <dd className="text-velvet-ink font-semibold tabular-nums">{formatPrice(order.tax)}</dd>
        </div>

        <div className="flex justify-between gap-4">
          <dt className="text-velvet-muted">Shipping</dt>
          <dd className="text-velvet-ink font-semibold tabular-nums">
            {order.shippingCost > 0 ? formatPrice(order.shippingCost) : 'Free'}
          </dd>
        </div>

        <div className="border-t border-velvet-plum pt-3 mt-3 flex items-baseline justify-between gap-4">
          <dt className="text-sm font-extrabold text-velvet-ink">Total</dt>
          <dd className="font-display font-semibold text-[22px] leading-tight text-velvet-plum tabular-nums">
            {formatPrice(order.amount)}
          </dd>
        </div>
      </dl>
    </Card>
  );
}
