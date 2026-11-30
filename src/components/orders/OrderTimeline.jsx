// Placed → Paid → Preparing → Shipped → Delivered timeline derived from order (guide §12); props: { order }.
import React from 'react';
import { Check, X } from 'lucide-react';
import { cn } from '@/utils/cn';

export default function OrderTimeline({ order }) {
  const status = order?.status || 'pending';
  const cancelled = status === 'cancelled';
  const paid = order?.payment?.status === 'paid' || ['refunded'].includes(order?.payment?.status);
  const rank = { pending: 0, confirmed: 1, processing: 2, shipped: 3, delivered: 4 }[status] ?? 0;

  const steps = cancelled
    ? [{ label: 'Placed', done: true }, { label: 'Cancelled', done: true, bad: true }]
    : [
        { label: 'Placed', done: true },
        { label: 'Paid', done: paid },
        { label: 'Preparing', done: rank >= 2 },
        { label: 'Shipped', done: rank >= 3 },
        { label: 'Delivered', done: rank >= 4 },
      ];
  const current = steps.findLastIndex((s) => s.done);

  return (
    <ol className="flex items-start" aria-label="Order progress">
      {steps.map((s, i) => {
        const last = i === steps.length - 1;
        const isCurrent = i === current;
        const nextDone = !last && steps[i + 1].done && !cancelled;

        return (
          <li key={s.label} className="flex-1 flex flex-col items-center text-center relative px-0.5">
            {!last && (
              <span
                aria-hidden="true"
                className={cn(
                  'absolute top-4 sm:top-[19px] left-1/2 w-full border-t-[3px]',
                  nextDone
                    ? 'border-solid border-velvet-plum'
                    : 'border-dashed border-velvet-plum/45'
                )}
              />
            )}
            <span
              aria-current={isCurrent ? 'step' : undefined}
              className={cn(
                'relative z-10 w-8 h-8 sm:w-[38px] sm:h-[38px] rounded-full flex items-center justify-center text-xs sm:text-sm font-display font-bold border-3 border-velvet-plum transition-colors',
                s.bad
                  ? 'bg-white border-dashed text-velvet-plum'
                  : isCurrent
                    ? 'bg-velvet-golden text-velvet-plum ring-2 ring-white ring-offset-2 ring-offset-velvet-plum'
                    : s.done
                      ? 'bg-velvet-purple text-white'
                      : 'bg-white text-velvet-muted'
              )}
            >
              {s.bad ? (
                <X className="w-4 h-4" strokeWidth={2.75} />
              ) : s.done ? (
                <Check className="w-4 h-4" strokeWidth={3} />
              ) : (
                i + 1
              )}
            </span>
            <span
              className={cn(
                'mt-2.5 text-[11px] sm:text-[13px] leading-tight',
                s.bad
                  ? 'font-extrabold text-velvet-plum line-through'
                  : s.done
                    ? 'font-extrabold text-velvet-plum'
                    : 'font-semibold text-velvet-muted'
              )}
            >
              {s.label}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
