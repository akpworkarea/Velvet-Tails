// "Order within 4h 12m for same-day dispatch" + delivery window (guide §4.4 / §13.1.16)
import React, { useEffect, useState } from 'react';
import { Truck } from 'lucide-react';
import { formatDateOnly } from '@/utils/formatters';

const fmt = (s) => {
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  return h > 0 ? `${h}h ${m}m` : `${m}m ${s % 60}s`;
};

export default function ShippingBox({ shipping }) {
  const [left, setLeft] = useState(shipping?.orderWithinSeconds ?? null);
  useEffect(() => {
    if (shipping?.orderWithinSeconds == null) return undefined;
    const t = setInterval(() => setLeft((s) => (s === null ? null : Math.max(0, s - 1))), 1000);
    return () => clearInterval(t);
  }, [shipping?.orderWithinSeconds]);

  if (!shipping) return null;
  const today = left !== null && left > 0;

  return (
    <div className="flex items-start gap-3 rounded-2xl bg-velvet-lavender/60 border border-velvet-line p-4 text-xs">
      <Truck className="w-5 h-5 text-velvet-purple shrink-0 mt-0.5" />
      <div className="space-y-0.5">
        <p className="font-semibold text-velvet-ink">
          {today ? <>Order within <span className="text-velvet-purple tabular-nums">{fmt(left)}</span> to ship today</> : 'Ships tomorrow'}
        </p>
        {shipping.deliveryFrom && (
          <p className="text-velvet-muted">
            Estimated delivery {formatDateOnly(shipping.deliveryFrom)} – {formatDateOnly(shipping.deliveryTo)}
          </p>
        )}
      </div>
    </div>
  );
}
