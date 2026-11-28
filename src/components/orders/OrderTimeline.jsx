// Placed → Paid → Preparing → Shipped → Delivered, derived from the order (guide §12)
import React from 'react';
import { Check, X } from 'lucide-react';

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
        return (
          <li key={s.label} className="flex-1 flex flex-col items-center text-center relative">
            {!last && <span aria-hidden="true" className={`absolute top-3.5 left-1/2 w-full h-0.5 ${steps[i + 1].done && !cancelled ? 'bg-velvet-purple' : 'bg-velvet-line'}`} />}
            <span
              aria-current={i === current ? 'step' : undefined}
              className={`relative z-10 w-7 h-7 rounded-full flex items-center justify-center text-[11px] font-bold border-2 ${
                s.bad ? 'bg-red-600 border-red-600 text-white' : s.done ? 'bg-velvet-purple border-velvet-purple text-white' : 'bg-white border-velvet-line text-velvet-muted'
              }`}
            >
              {s.bad ? <X className="w-3.5 h-3.5" /> : s.done ? <Check className="w-3.5 h-3.5" /> : i + 1}
            </span>
            <span className={`mt-2 text-[10px] sm:text-xs font-semibold ${s.bad ? 'text-red-700' : s.done ? 'text-velvet-ink' : 'text-velvet-muted'}`}>{s.label}</span>
          </li>
        );
      })}
    </ol>
  );
}
