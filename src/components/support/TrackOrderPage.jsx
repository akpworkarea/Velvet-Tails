// POST /api/track – guest order tracking (guide §6.11). Wrong number or email → same 404.
import React, { useState } from 'react';
import { Check, X, Truck } from 'lucide-react';
import { postTrack } from '@/services/catalogApi';
import { errMsg } from '@/services/api';
import usePageTitle from '@/hooks/usePageTitle';
import FormField from '@/components/store/ui/FormField';
import Container from '@/components/store/sections/Container';
import { formatDate, formatPrice, formatDateOnly } from '@/utils/formatters';

export default function TrackOrderPage() {
  usePageTitle('Track your order');
  const [f, setF] = useState({ orderNumber: '', email: '' });
  const [state, setState] = useState({ busy: false, error: '', order: null });

  const submit = async (e) => {
    e.preventDefault();
    if (!f.orderNumber.trim() || !f.email.trim()) return setState({ busy: false, error: 'Enter your order number and email.', order: null });
    setState({ busy: true, error: '', order: null });
    try { const { data } = await postTrack(f.orderNumber, f.email); setState({ busy: false, error: '', order: data.order }); }
    catch (err) { setState({ busy: false, error: errMsg(err, 'We couldn’t find an order with those details.'), order: null }); }
  };
  const o = state.order;

  return (
    <div className="py-10 font-body text-velvet-ink">
      <Container className="max-w-2xl space-y-8">
        <div className="text-center space-y-2">
          <p className="text-[10px] font-bold uppercase tracking-widest text-velvet-golden-dark">Where’s my order?</p>
          <h1 className="font-display text-3xl sm:text-4xl">Track your <span className="font-accent italic text-velvet-purple">order</span></h1>
          <p className="text-sm text-velvet-muted">Use the order number from your confirmation email and the email you ordered with.</p>
        </div>
        <form onSubmit={submit} className="bg-white border border-velvet-line rounded-3xl shadow-card p-6 sm:p-8 space-y-4">
          <FormField label="Order number" required name="orderNumber" value={f.orderNumber} onChange={(e) => setF({ ...f, orderNumber: e.target.value })} placeholder="VT-2026-A5155B" autoCapitalize="characters" />
          <FormField label="Email" required type="email" name="email" autoComplete="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} />
          {state.error && <p role="alert" className="text-xs text-red-600">{state.error}</p>}
          <button type="submit" disabled={state.busy} className="w-full py-3.5 rounded-lg bg-velvet-purple hover:bg-velvet-purple-dark text-white text-xs font-bold uppercase tracking-wider shadow-md disabled:opacity-50">{state.busy ? 'Looking it up…' : 'Track order'}</button>
        </form>

        {o && (
          <div className="bg-white border border-velvet-line rounded-3xl shadow-card p-6 sm:p-8 space-y-6" aria-live="polite">
            <div className="flex flex-wrap items-center justify-between gap-2"><div><p className="text-[10px] font-bold uppercase tracking-widest text-velvet-golden-dark">Order</p><h2 className="font-display text-xl font-bold">#{o.orderNumber}</h2></div><p className="text-xs text-velvet-muted">Placed {formatDate(o.placedAt)} · {formatPrice(o.amount)}</p></div>
            <ol className="space-y-0">
              {o.timeline.map((t, i) => (
                <li key={t.key} className="flex gap-3">
                  <div className="flex flex-col items-center"><span className={`w-6 h-6 rounded-full flex items-center justify-center border-2 ${t.key === 'cancelled' ? 'bg-red-600 border-red-600 text-white' : t.done ? 'bg-velvet-purple border-velvet-purple text-white' : 'border-velvet-line bg-white'}`}>{t.key === 'cancelled' ? <X className="w-3 h-3" /> : t.done && <Check className="w-3 h-3" />}</span>{i < o.timeline.length - 1 && <span className={`w-0.5 flex-1 min-h-6 ${t.done ? 'bg-velvet-purple' : 'bg-velvet-line'}`} />}</div>
                  <div className="pb-5 -mt-0.5"><p className={`text-sm font-semibold ${t.done ? 'text-velvet-ink' : 'text-velvet-muted'}`}>{t.label}</p>{t.at && <p className="text-[11px] text-velvet-muted">{formatDate(t.at)}</p>}</div>
                </li>
              ))}
            </ol>
            {o.tracking && <div className="flex items-start gap-3 p-4 rounded-2xl bg-velvet-lavender/60 border border-velvet-line text-xs"><Truck className="w-5 h-5 text-velvet-purple shrink-0" /><div><p className="font-semibold">{o.tracking.courier || 'Courier'} · AWB {o.tracking.awb}</p>{o.estimatedDelivery && <p className="text-velvet-muted">Expected {formatDateOnly(o.estimatedDelivery.from)} – {formatDateOnly(o.estimatedDelivery.to)}</p>}</div></div>}
            <ul className="divide-y divide-velvet-line border-t border-velvet-line">
              {o.items.map((it, i) => (
                <li key={i} className="flex items-center gap-3 py-3 text-xs"><img src={it.image || '/logo/215344079_padded_logo.png'} alt="" className="w-12 h-12 rounded-lg object-cover bg-velvet-lavender" /><div className="flex-1 min-w-0"><p className="font-semibold text-sm truncate">{it.title}</p><p className="text-velvet-muted">{[it.variantLabel, it.engraving && `Engraving: ${it.engraving}`].filter(Boolean).join(' · ')}</p></div><span className="text-velvet-muted">× {it.qty}</span></li>
              ))}
            </ul>
            <p className="text-[11px] text-velvet-muted">Shipping to {o.shipTo?.city}, {o.shipTo?.state}</p>
          </div>
        )}
      </Container>
    </div>
  );
}
