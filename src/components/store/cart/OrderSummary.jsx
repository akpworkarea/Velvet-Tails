// Totals come from the server's `summary`; guests see subtotal only. Props: { cart, onCheckout, busy }.
import React from 'react';
import { Link } from 'react-router-dom';
import { Lock, ShieldCheck, ArrowRight, Sparkles } from 'lucide-react';
import { useSelector } from 'react-redux';
import { formatPrice } from '@/utils/formatters';
import { RETURN_DAYS } from '@/config/storeRules';
import { cn } from '@/utils/cn';
import { recipes } from '@/theme/recipes';
import StickerCard from '../ui/StickerCard';
import SummaryRow from '../ui/SummaryRow';
import TotalRow from '../ui/TotalRow';
import InlineAlert from '../ui/InlineAlert';

export default function OrderSummary({ cart, onCheckout, busy }) {
  const { summary, promo } = cart;
  const authed = useSelector((s) => s.auth.isAuthenticated);
  const guest = !!cart.isGuest;

  return (
    <div className="space-y-6 font-body">
      <StickerCard
        fill="white"
        shadow="lg"
        className="p-5 md:p-6 lg:p-7 space-y-5 shadow-sticker lg:shadow-sticker-lg"
      >
        <div className="flex items-center justify-between gap-3 pb-4 border-b-2 border-dashed border-velvet-plum">
          <h3 className="font-display font-bold text-xl md:text-2xl text-velvet-plum">Order Summary</h3>
          <span className="inline-flex items-center px-3 py-0.5 rounded-full bg-velvet-lavender border-2 border-velvet-plum text-xs text-velvet-plum font-extrabold tracking-wider uppercase">
            INR
          </span>
        </div>

        <dl className="space-y-3">
          <SummaryRow
            label={`Subtotal (${cart.itemCount} ${cart.itemCount === 1 ? 'line' : 'lines'})`}
            value={formatPrice(summary.subtotal)}
          />
          {summary.discount > 0 && (
            <SummaryRow
              tone="discount"
              label={`Discount${promo?.code ? ` (${promo.code})` : ''}`}
              value={formatPrice(summary.discount)}
            />
          )}
          {guest ? (
            <SummaryRow tone="muted" label="Shipping & tax" value="Calculated at checkout" />
          ) : (
            <>
              <SummaryRow
                tone={summary.shippingCost === 0 ? 'free' : 'normal'}
                label="Shipping"
                value={summary.shippingCost === 0 ? 'Free' : formatPrice(summary.shippingCost)}
              />
              <SummaryRow label="Tax" value={formatPrice(summary.tax)} />
            </>
          )}
        </dl>

        <TotalRow label={guest ? 'Subtotal' : 'Total'} value={formatPrice(summary.total)} divider="both" />

        {summary.savings > 0 && (
          <div className="bg-velvet-golden border-3 border-velvet-plum rounded-2xl px-4 py-3 text-xs sm:text-sm text-velvet-plum text-center font-extrabold flex items-center justify-center gap-2">
            <Sparkles className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>You’re saving {formatPrice(summary.savings)} on this order</span>
          </div>
        )}

        <button
          type="button"
          onClick={onCheckout}
          disabled={!cart.canCheckout || busy}
          className={cn(
            'w-full h-[56px] lg:h-[60px] px-6 rounded-full bg-velvet-purple hover:bg-velvet-purple-dark text-white border-3 border-velvet-plum shadow-sticker text-sm sm:text-base font-extrabold uppercase tracking-wider flex items-center justify-center gap-2.5',
            'disabled:opacity-50 disabled:shadow-none disabled:cursor-not-allowed disabled:transform-none',
            recipes.stickerInteractive,
            recipes.focusRing
          )}
        >
          <span>{authed ? 'Proceed to checkout' : 'Sign in to checkout'}</span>
          <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
        </button>

        {!cart.canCheckout && cart.items.length > 0 && (
          <InlineAlert tone="soft" role="alert">
            Fix the highlighted items above to continue.
          </InlineAlert>
        )}

        <div className="flex items-center justify-center gap-2 text-xs text-velvet-muted font-semibold pt-1">
          <Lock className="w-4 h-4 text-velvet-plum shrink-0" aria-hidden="true" />
          <span>Secure checkout powered by PayU</span>
        </div>

        <div className="pt-4 border-t-2 border-dashed border-velvet-plum/30 text-xs text-velvet-muted leading-relaxed">
          <div className="flex items-start gap-2.5">
            <ShieldCheck className="w-4 h-4 text-velvet-plum shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <span className="font-bold text-velvet-plum">{RETURN_DAYS}-day returns:</span> on delivered orders, see our{' '}
              <Link
                to="/return-policy"
                className={cn('font-bold text-velvet-purple underline hover:text-velvet-plum rounded', recipes.focusRing)}
              >
                return policy
              </Link>
              .
            </div>
          </div>
        </div>
      </StickerCard>

      <StickerCard
        fill="lavender"
        shadow="sm"
        className="border-dashed p-5 flex items-center justify-between gap-4"
      >
        <div>
          <h5 className="font-display font-bold text-base text-velvet-plum">Need sizing advice?</h5>
          <p className="text-xs text-velvet-muted mt-0.5">Our team is happy to help.</p>
        </div>
        <Link
          to="/contact"
          className={cn(
            'shrink-0 min-h-[44px] px-5 py-2 rounded-full bg-white hover:bg-velvet-lavender border-3 border-velvet-plum shadow-sticker-sm text-velvet-plum text-xs font-extrabold uppercase tracking-wider inline-flex items-center',
            recipes.stickerInteractive,
            recipes.focusRing
          )}
        >
          Contact us
        </Link>
      </StickerCard>
    </div>
  );
}
