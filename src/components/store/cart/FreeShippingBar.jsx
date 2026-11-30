// Free shipping progress card for CartPage; props: { summary }.
import React from 'react';
import { Truck, Check } from 'lucide-react';
import { formatPrice } from '@/utils/formatters';
import { cn } from '@/utils/cn';
import StickerCard from '../ui/StickerCard';
import ProgressTrack from '../ui/ProgressTrack';

export default function FreeShippingBar({ summary }) {
  if (!summary?.freeShippingThreshold) return null;
  const done = summary.qualifiesForFreeShipping;

  return (
    <StickerCard fill="white" shadow="md" className="p-[18px] md:p-6 space-y-3 font-body">
      <div className="flex items-center gap-3 text-sm sm:text-base">
        <span
          aria-hidden="true"
          className={cn(
            'w-10 h-10 rounded-full border-3 border-velvet-plum flex items-center justify-center shrink-0',
            done ? 'bg-velvet-golden text-velvet-plum' : 'bg-velvet-lavender text-velvet-purple'
          )}
        >
          {done ? <Check className="w-5 h-5" strokeWidth={2.75} /> : <Truck className="w-5 h-5" strokeWidth={2.25} />}
        </span>
        <p className="text-velvet-ink leading-snug">
          {done ? (
            <span className="font-bold text-velvet-plum">You’ve unlocked free shipping!</span>
          ) : (
            <>
              Add <span className="font-bold text-velvet-purple tabular-nums">{formatPrice(summary.amountToFreeShipping)}</span>{' '}
              more for free shipping
            </>
          )}
        </p>
      </div>

      <ProgressTrack
        value={summary.freeShippingProgress}
        complete={done}
        label="Progress to free shipping"
      />
    </StickerCard>
  );
}
