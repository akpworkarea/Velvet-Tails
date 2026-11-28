// Totals come from the server's `summary` (guide §4.6). Guests see subtotal only.
import React from 'react';
import { Link } from 'react-router-dom';
import { Lock, ShieldCheck, ArrowRight, Sparkles } from 'lucide-react';
import { useSelector } from 'react-redux';
import { formatPrice } from '@/utils/formatters';
import { RETURN_DAYS } from '@/config/storeRules';

export default function OrderSummary({ cart, onCheckout, busy }) {
  const { summary, promo } = cart;
  const authed = useSelector((s) => s.auth.isAuthenticated);
  const guest = !!cart.isGuest;

  return (
    <div className="space-y-6 font-body">
      <div className="bg-white border border-velvet-line rounded-3xl p-6 sm:p-8 shadow-card space-y-6">
        <div className="flex items-center justify-between pb-4 border-b border-velvet-line">
          <h3 className="font-display font-bold text-xl">Order Summary</h3>
          <span className="text-xs text-velvet-muted font-bold tracking-wider uppercase">INR</span>
        </div>

        <dl className="space-y-3.5 text-xs sm:text-sm">
          <div className="flex justify-between text-velvet-muted"><dt>Subtotal ({cart.itemCount} {cart.itemCount === 1 ? 'line' : 'lines'})</dt><dd className="font-semibold text-velvet-ink">{formatPrice(summary.subtotal)}</dd></div>
          {summary.discount > 0 && (
            <div className="flex justify-between text-emerald-700"><dt>Discount{promo?.code ? ` (${promo.code})` : ''}</dt><dd className="font-bold">−{formatPrice(summary.discount)}</dd></div>
          )}
          {guest ? (
            <div className="flex justify-between text-velvet-muted"><dt>Shipping &amp; tax</dt><dd className="text-[11px]">Calculated at checkout</dd></div>
          ) : (
            <>
              <div className="flex justify-between items-center text-velvet-muted">
                <dt>Shipping</dt>
                <dd>{summary.shippingCost === 0 ? <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold text-[10px] tracking-wider uppercase">Free</span> : <span className="font-semibold text-velvet-ink">{formatPrice(summary.shippingCost)}</span>}</dd>
              </div>
              <div className="flex justify-between text-velvet-muted"><dt>Tax</dt><dd className="font-semibold text-velvet-ink">{formatPrice(summary.tax)}</dd></div>
            </>
          )}
        </dl>

        <div className="border-t border-velvet-line pt-4 flex justify-between items-baseline">
          <span className="font-display font-bold text-lg">{guest ? 'Subtotal' : 'Total'}</span>
          <span className="font-display text-3xl font-bold text-velvet-purple">{formatPrice(summary.total)}</span>
        </div>

        {summary.savings > 0 && (
          <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3 text-xs text-emerald-800 text-center font-semibold flex items-center justify-center gap-1.5"><Sparkles className="w-3.5 h-3.5" /> You’re saving {formatPrice(summary.savings)} on this order</div>
        )}

        <button
          type="button"
          onClick={onCheckout}
          disabled={!cart.canCheckout || busy}
          className="w-full py-4 px-6 rounded-xl bg-velvet-purple hover:bg-velvet-purple-dark text-white text-xs font-bold uppercase tracking-wider transition-all shadow-md flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <span>{authed ? 'Proceed to checkout' : 'Sign in to checkout'}</span><ArrowRight className="w-4 h-4" />
        </button>
        {!cart.canCheckout && cart.items.length > 0 && <p role="alert" className="text-[11px] text-amber-700 text-center">Fix the highlighted items above to continue.</p>}

        <div className="space-y-3 pt-1 text-center">
          <div className="flex items-center justify-center gap-1.5 text-velvet-muted"><Lock className="w-3.5 h-3.5 text-emerald-600" /><span className="font-medium text-[11px]">Secure checkout powered by PayU</span></div>
        </div>

        <div className="pt-4 border-t border-velvet-line space-y-3 text-[11px] text-velvet-muted leading-relaxed">
          <div className="flex items-start gap-2.5"><ShieldCheck className="w-4 h-4 text-velvet-golden shrink-0 mt-0.5" /><div><span className="font-bold text-velvet-ink">{RETURN_DAYS}-day returns:</span> on delivered orders, see our <Link to="/return-policy" className="underline hover:text-velvet-purple">return policy</Link>.</div></div>
        </div>
      </div>

      <div className="bg-velvet-lavender/50 border border-velvet-line rounded-2xl p-5 text-xs flex items-center justify-between gap-4">
        <div><h5 className="font-bold text-velvet-ink">Need sizing advice?</h5><p className="text-[11px] text-velvet-muted">Our team is happy to help.</p></div>
        <Link to="/contact" className="shrink-0 px-4 py-2 rounded-lg border border-velvet-purple text-velvet-purple text-[11px] font-bold uppercase tracking-wider hover:bg-white">Contact us</Link>
      </div>
    </div>
  );
}
