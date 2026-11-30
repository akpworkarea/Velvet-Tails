// Single order card in OrderHistory; props: { order, payLeft, itemsSummary, onPayNow }.
import React from 'react';
import { Link } from 'react-router-dom';
import { Clock, ArrowRight } from 'lucide-react';
import { formatPrice } from '@/utils/formatters';
import { cn } from '@/utils/cn';
import { recipes } from '@/theme/recipes';
import OrderStatusBadge from './OrderStatusBadge';
import { orderNo, mmss } from './orderUtils';

export default function OrderCard({ order, payLeft = 0, itemsSummary, onPayNow }) {
  const dateStr = new Date(order.createdAt).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
  const number = orderNo(order);
  const itemCount = order.items?.length || 0;

  const triggerPay = (e) => {
    e.preventDefault();
    e.stopPropagation();
    onPayNow?.(order._id);
  };

  return (
    <li>
      <Link
        to={`/account/orders/${order._id}`}
        className={cn(
          'group block bg-white border-3 border-velvet-plum rounded-[24px] md:rounded-[28px] p-5 md:p-6 shadow-sticker-sm md:shadow-sticker',
          'motion-safe:transition-[transform,box-shadow] duration-fast ease-out motion-safe:hover:-translate-y-0.5',
          'flex flex-col sm:flex-row sm:items-center justify-between gap-4 sm:gap-6',
          recipes.focusRing
        )}
      >
        <div className="space-y-1.5 min-w-0">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
            <span className="font-display font-semibold text-base sm:text-lg text-velvet-plum">
              Order #{number}
            </span>
            <OrderStatusBadge status={order.status || 'pending'} />
          </div>

          <p className="text-sm font-semibold text-velvet-ink truncate">{itemsSummary}</p>

          {payLeft > 0 && (
            <p className="text-xs font-extrabold text-velvet-gold-ink tabular-nums">
              Awaiting payment · <span className="inline-block min-w-[44px] tabular-nums">{mmss(payLeft)}</span> left
            </p>
          )}

          <p className="flex items-center gap-1.5 text-xs font-semibold text-velvet-muted">
            <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>{dateStr}</span>
            <span aria-hidden="true">•</span>
            <span>
              {itemCount} {itemCount === 1 ? 'item' : 'items'}
            </span>
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-between sm:justify-end gap-4 pt-4 sm:pt-0 border-t-2 border-dashed border-velvet-lavender-deep sm:border-t-0 shrink-0">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-velvet-muted block">
              Total Amount
            </span>
            <span className="font-display font-bold text-[22px] leading-tight text-velvet-plum tabular-nums">
              {formatPrice(order.amount || 0)}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {payLeft > 0 && (
              <span
                role="link"
                tabIndex={0}
                onClick={triggerPay}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') triggerPay(e);
                }}
                className={cn(
                  'min-h-[44px] px-5 py-2 rounded-full bg-velvet-purple hover:bg-velvet-purple-dark text-white border-3 border-velvet-plum shadow-sticker-sm text-xs font-extrabold uppercase tracking-wider inline-flex items-center justify-center whitespace-nowrap transition-colors',
                  recipes.stickerInteractive,
                  recipes.focusRing
                )}
              >
                Pay now
              </span>
            )}
            <span className="min-h-[44px] px-4 py-2 rounded-full bg-white group-hover:bg-velvet-lavender border-3 border-velvet-plum text-velvet-plum text-xs font-extrabold uppercase tracking-wider inline-flex items-center gap-1.5 whitespace-nowrap transition-colors">
              <span>Details</span>
              <ArrowRight className="w-3.5 h-3.5 text-velvet-purple" aria-hidden="true" />
            </span>
          </div>
        </div>
      </Link>
    </li>
  );
}
