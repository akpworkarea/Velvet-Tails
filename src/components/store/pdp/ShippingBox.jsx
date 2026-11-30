// Live dispatch countdown and delivery window sticker card; props: { shipping }.
import React, { useEffect, useState } from 'react';
import { Truck } from 'lucide-react';
import { formatDateOnly } from '@/utils/formatters';
import StickerCard from '../ui/StickerCard';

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
    <StickerCard fill="white" shadow="sm" className="flex items-center gap-3.5 p-4 text-sm">
      <span
        aria-hidden="true"
        className="w-11 h-11 rounded-full border-3 border-velvet-plum bg-velvet-golden text-velvet-plum flex items-center justify-center shrink-0"
      >
        <Truck className="w-5 h-5" />
      </span>
      <div className="space-y-0.5 min-w-0">
        <p className="font-bold text-velvet-plum">
          {today ? (
            <>
              Order within{' '}
              <span className="font-extrabold text-velvet-purple tabular-nums">{fmt(left)}</span> to
              ship today
            </>
          ) : (
            'Ships tomorrow'
          )}
        </p>
        {shipping.deliveryFrom && (
          <p className="text-xs sm:text-sm text-velvet-muted">
            Estimated delivery {formatDateOnly(shipping.deliveryFrom)} –{' '}
            {formatDateOnly(shipping.deliveryTo)}
          </p>
        )}
      </div>
    </StickerCard>
  );
}
