// Payment acceptance pills for the Tag Shop footer; props: { className = '' }.
import React from 'react';
import { PAYMENT_BADGES } from '@/config/storeRules';
import { cn } from '@/utils/cn';

export default function PaymentBadges({ className = '' }) {
  if (!PAYMENT_BADGES?.length) return null;

  return (
    <div className={cn('pt-1', className)}>
      <span className="text-xs uppercase tracking-wider font-extrabold text-velvet-golden block mb-2.5">
        We accept
      </span>
      <div className="flex flex-wrap gap-2">
        {PAYMENT_BADGES.map((badge) => (
          <span
            key={badge}
            className="px-2.5 py-1 rounded-lg border-2 border-velvet-golden bg-white text-[10px] font-extrabold tracking-wider text-velvet-plum uppercase"
          >
            {badge}
          </span>
        ))}
      </div>
    </div>
  );
}
