// Order details header with 44px back link, Fredoka order title, customer metadata, and status pills; props: { order, onBack, backLabel = 'Back to Orders' }.
import React from 'react';
import Card from '../ui/Card';
import { orderStatusCls, paymentStatusCls, statusLabel } from '../ui/orderStyles';
import { formatDate } from '@/utils/formatters';
import { cn } from '@/utils/cn';

export default function OrderHeader({ order, onBack, backLabel = 'Back to Orders' }) {
  const displayNumber = order.orderNumber || order._id?.slice(-8).toUpperCase();

  return (
    <div className="space-y-4">
      <div>
        <button
          type="button"
          onClick={onBack}
          className="min-h-[44px] inline-flex items-center text-sm font-bold text-velvet-purple hover:text-velvet-plum hover:underline underline-offset-4 rounded-console px-1 -ml-1 transition-colors duration-fast focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-velvet-purple/20"
        >
          ← {backLabel}
        </button>
      </div>

      <Card className="p-5">
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
          <div className="min-w-0">
            <h1 className="font-display font-semibold text-2xl md:text-[28px] leading-tight text-velvet-plum tabular-nums">
              Order #{displayNumber}
            </h1>
            <p className="text-[13px] text-velvet-muted mt-1">
              Placed on {formatDate(order.createdAt)}
            </p>
            <p className="text-[13px] text-velvet-muted truncate">
              Customer: {order.userId?.email || 'N/A'}
            </p>
          </div>

          <div className="flex flex-wrap sm:flex-col sm:items-end gap-2 shrink-0">
            <span className={cn(orderStatusCls(order.status), 'px-3 py-1 text-xs')}>
              {statusLabel(order.status)}
            </span>
            <span className={cn(paymentStatusCls(order.payment?.status), 'px-3 py-1 text-xs')}>
              Payment: {statusLabel(order.payment?.status)}
            </span>
          </div>
        </div>
      </Card>
    </div>
  );
}
