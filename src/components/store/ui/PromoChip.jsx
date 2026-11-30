// Promo status chip for applied or pending promo codes; props: { promo, onRemove, action, className = '' }.
import React from 'react';
import { Check } from 'lucide-react';
import { cn } from '@/utils/cn';
import { recipes } from '@/theme/recipes';

export default function PromoChip({ promo, onRemove, action, className = '' }) {
  if (!promo) return null;
  const applied = !!promo.applied;

  return (
    <div
      className={cn(
        'inline-flex flex-wrap items-center gap-2.5 px-4 py-2 min-h-[44px] rounded-2xl border-2 text-xs sm:text-sm font-body font-bold text-velvet-plum',
        applied
          ? 'bg-velvet-lavender-deep border-velvet-plum shadow-sticker-sm'
          : 'bg-white border-dashed border-velvet-plum',
        className
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          'w-5 h-5 rounded-full border-2 border-velvet-plum flex items-center justify-center text-xs font-extrabold shrink-0',
          applied ? 'bg-white text-velvet-purple' : 'bg-velvet-golden text-velvet-plum'
        )}
      >
        {applied ? <Check className="w-3 h-3" strokeWidth={3} /> : '!'}
      </span>
      <span className="min-w-0 leading-snug">{promo.message || promo.code}</span>
      {onRemove && (
        <button
          type="button"
          onClick={onRemove}
          className={cn(
            'ml-1 min-h-[44px] -my-2 px-1.5 inline-flex items-center text-xs font-extrabold text-velvet-plum hover:text-velvet-purple underline underline-offset-2 rounded',
            recipes.focusRing
          )}
        >
          Remove
        </button>
      )}
      {action}
    </div>
  );
}
