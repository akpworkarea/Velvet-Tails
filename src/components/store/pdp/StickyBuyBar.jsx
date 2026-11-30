// Mobile and tablet fixed bottom sticky add-to-cart bar shown when main CTA leaves viewport; props: { title, variantLabel, priceText, onAdd, disabled, busy, added, visible }.
import React from 'react';
import { ShoppingBag, Check } from 'lucide-react';
import Button from '../ui/Button';
import { cn } from '@/utils/cn';

export default function StickyBuyBar({
  title,
  variantLabel,
  priceText,
  onAdd,
  disabled = false,
  busy = false,
  added = false,
  visible = false,
}) {
  return (
    <div
      aria-hidden={!visible}
      className={cn(
        'lg:hidden fixed inset-x-0 bottom-0 z-40 bg-white border-t-3 border-velvet-plum shadow-pop px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]',
        'motion-safe:transition-[transform,opacity] motion-safe:duration-200 ease-out motion-reduce:transition-opacity',
        visible
          ? 'translate-y-0 opacity-100'
          : 'translate-y-full motion-reduce:translate-y-0 opacity-0 pointer-events-none'
      )}
    >
      <div className="max-w-container mx-auto flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs sm:text-[13px] font-semibold text-velvet-muted truncate">
            {variantLabel || title}
          </p>
          <p className="font-display font-bold text-lg text-velvet-purple leading-tight">
            {priceText}
          </p>
        </div>

        <Button
          type="button"
          variant={added ? 'gold' : 'primary'}
          size="sm"
          onClick={onAdd}
          disabled={!visible || disabled}
          tabIndex={visible ? 0 : -1}
          aria-live="polite"
          className="shrink-0 px-5 min-h-[44px]"
        >
          {added ? <Check className="w-4 h-4" /> : <ShoppingBag className="w-4 h-4" />}
          <span>{busy ? 'Adding…' : added ? 'Added' : 'Add to cart'}</span>
        </Button>
      </div>
    </div>
  );
}
