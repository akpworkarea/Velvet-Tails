import React from 'react';
import { Truck, Check } from 'lucide-react';
import { formatPrice } from '@/utils/formatters';

export default function FreeShippingBar({ summary }) {
  if (!summary?.freeShippingThreshold) return null;
  const done = summary.qualifiesForFreeShipping;
  return (
    <div className="bg-white border border-velvet-line rounded-2xl p-4 sm:p-5 shadow-card space-y-2.5">
      <div className="flex items-center gap-2.5 text-xs sm:text-sm">
        {done ? <Check className="w-4 h-4 text-emerald-600" /> : <Truck className="w-4 h-4 text-velvet-purple" />}
        <p className="text-velvet-ink">
          {done ? <span className="font-semibold text-emerald-700">You’ve unlocked free shipping!</span> : <>Add <span className="font-bold text-velvet-purple">{formatPrice(summary.amountToFreeShipping)}</span> more for free shipping</>}
        </p>
      </div>
      <div className="h-2 rounded-full bg-velvet-lavender overflow-hidden" role="progressbar" aria-valuenow={summary.freeShippingProgress} aria-valuemin={0} aria-valuemax={100} aria-label="Progress to free shipping">
        <div className={`h-full rounded-full transition-all duration-500 ${done ? 'bg-emerald-500' : 'bg-velvet-purple'}`} style={{ width: `${summary.freeShippingProgress}%` }} />
      </div>
    </div>
  );
}
