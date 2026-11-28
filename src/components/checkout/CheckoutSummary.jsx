// Order summary body: cart lines + the SERVER quote (POST /api/orders/quote)
import React from 'react';
import { ShieldCheck } from 'lucide-react';
import { formatPrice } from '@/utils/formatters';
import { RETURN_DAYS } from '@/config/storeRules';

export default function CheckoutSummary({ items, breakdown, discountCode, loading }) {
  const b = breakdown;
  return (
    <div className="space-y-5">
      <ul className="space-y-3 max-h-64 overflow-y-auto pr-1 scrollbar-thin">
        {items.map((l) => (
          <li key={l.id} className="flex items-center gap-3 text-xs">
            <span className="relative w-14 h-14 rounded-xl bg-velvet-lavender overflow-hidden shrink-0 border border-velvet-line">
              <img src={l.image || '/logo/215344079_padded_logo.png'} alt="" loading="lazy" className="w-full h-full object-cover" />
              <span className="absolute top-0 right-0 min-w-5 h-5 px-1 rounded-bl-lg bg-velvet-purple text-white text-[10px] font-bold flex items-center justify-center">{l.qty}</span>
            </span>
            <span className="flex-1 min-w-0">
              <span className="block text-velvet-ink font-semibold line-clamp-2">{l.title}</span>
              {(l.variantLabel || l.personalization) && <span className="block text-[10px] text-velvet-muted truncate">{[l.variantLabel, l.personalization && `Engraving: ${l.personalization.text}`].filter(Boolean).join(' · ')}</span>}
            </span>
            <span className="font-semibold text-velvet-ink shrink-0">{formatPrice(l.lineTotal)}</span>
          </li>
        ))}
      </ul>

      <dl className={`border-t border-velvet-line pt-4 space-y-2 text-xs transition-opacity ${loading ? 'opacity-50' : ''}`} aria-busy={loading}>
        {b ? (
          <>
            <div className="flex justify-between text-velvet-muted"><dt>Subtotal</dt><dd className="font-semibold text-velvet-ink">{formatPrice(b.subtotal)}</dd></div>
            {b.discount > 0 && <div className="flex justify-between text-emerald-700"><dt>Discount{discountCode ? ` (${discountCode})` : ''}</dt><dd className="font-bold">−{formatPrice(b.discount)}</dd></div>}
            <div className="flex justify-between text-velvet-muted"><dt>Shipping</dt><dd>{b.shippingCost === 0 ? <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold text-[10px]">FREE</span> : <span className="font-semibold text-velvet-ink">{formatPrice(b.shippingCost)}</span>}</dd></div>
            <div className="flex justify-between text-velvet-muted"><dt>Tax</dt><dd className="font-semibold text-velvet-ink">{formatPrice(b.tax)}</dd></div>
          </>
        ) : (
          <p className="text-velvet-muted">Calculating your total…</p>
        )}
      </dl>

      <div className="border-t border-velvet-line pt-4 flex justify-between items-baseline">
        <span className="font-display font-semibold text-base">Total</span>
        <span className="font-display text-xl font-bold text-velvet-purple">{b ? formatPrice(b.total) : '—'}</span>
      </div>

      <p className="text-[11px] text-velvet-muted flex items-center justify-center gap-1.5 text-center">
        <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" /> Secure payment via PayU • {RETURN_DAYS}-day returns
      </p>
    </div>
  );
}
