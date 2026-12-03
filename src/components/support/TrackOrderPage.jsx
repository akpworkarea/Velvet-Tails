// POST /api/track – guest order tracking (guide §6.11). Wrong number or email → same 404.
import React, { useState } from 'react';
import { Check, Truck, X } from 'lucide-react';
import { postTrack } from '@/services/catalogApi';
import { errMsg } from '@/services/api';
import usePageTitle from '@/hooks/usePageTitle';
import { cn } from '@/utils/cn';
import { formatDate, formatDateOnly, formatPrice } from '@/utils/formatters';
import FormField from '@/components/store/ui/FormField';
import StickerCard from '@/components/store/ui/StickerCard';
import Button from '@/components/store/ui/Button';
import InlineAlert from '@/components/store/ui/InlineAlert';
import Container from '@/components/store/sections/Container';
import { recipes } from '@/theme/recipes';

export default function TrackOrderPage() {
  usePageTitle('Track your order');
  const [f, setF] = useState({ orderNumber: '', email: '' });
  const [state, setState] = useState({ busy: false, error: '', order: null });

  const submit = async (e) => {
    e.preventDefault();
    if (!f.orderNumber.trim() || !f.email.trim()) {
      return setState({ busy: false, error: 'Enter your order number and email.', order: null });
    }
    setState({ busy: true, error: '', order: null });
    try {
      const { data } = await postTrack(f.orderNumber, f.email);
      setState({ busy: false, error: '', order: data.order });
    } catch (err) {
      setState({
        busy: false,
        error: errMsg(err, 'We couldn’t find an order with those details.'),
        order: null,
      });
    }
  };

  const o = state.order;

  return (
    <div className="py-8 md:py-12 font-body text-velvet-ink text-base leading-[1.6]">
      <Container className="max-w-2xl space-y-8">
        <div className="text-center space-y-3">
          <p className={recipes.eyebrow}>Where’s my order?</p>
          <h1 className="font-display font-semibold text-velvet-plum leading-[1.08] text-[32px] md:text-[40px] lg:text-[48px]">
            Track your{' '}
            <span className="inline-block bg-velvet-golden text-velvet-plum px-3 py-0.5 rounded-2xl border-2 border-velvet-plum -rotate-2">
              order
            </span>
          </h1>
          <p className="text-sm sm:text-base text-velvet-muted max-w-md mx-auto">
            Use the order number from your confirmation email and the email you ordered with.
          </p>
        </div>

        <StickerCard
          as="form"
          onSubmit={submit}
          noValidate
          fill="white"
          className="rounded-card md:rounded-[36px] shadow-sticker-sm md:shadow-sticker lg:shadow-sticker-lg px-[18px] py-6 sm:px-7 sm:py-8 md:p-10 space-y-5"
        >
          <FormField
            label="Order number"
            required
            name="orderNumber"
            value={f.orderNumber}
            onChange={(e) => setF({ ...f, orderNumber: e.target.value })}
            placeholder="VT-2026-A5155B"
            autoCapitalize="characters"
          />
          <FormField
            label="Email"
            required
            type="email"
            name="email"
            autoComplete="email"
            value={f.email}
            onChange={(e) => setF({ ...f, email: e.target.value })}
          />

          {state.error && <InlineAlert tone="error">{state.error}</InlineAlert>}

          <Button
            type="submit"
            variant="primary"
            disabled={state.busy}
            className="w-full min-h-[56px] disabled:shadow-none"
          >
            {state.busy ? 'Looking it up…' : 'Track order'}
          </Button>
        </StickerCard>

        {o && (
          <StickerCard
            fill="white"
            aria-live="polite"
            className="rounded-card md:rounded-[36px] shadow-sticker-sm md:shadow-sticker lg:shadow-sticker-lg px-[18px] py-6 sm:px-7 sm:py-8 md:p-10 space-y-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 pb-5 border-b-2 border-dashed border-velvet-plum/25">
              <div>
                <p className={recipes.eyebrow}>Order</p>
                <h2 className="font-display font-semibold text-2xl text-velvet-plum">
                  #{o.orderNumber}
                </h2>
              </div>
              <p className="text-sm font-semibold text-velvet-muted">
                Placed {formatDate(o.placedAt)} · {formatPrice(o.amount)}
              </p>
            </div>

            <ol className="space-y-0">
              {o.timeline.map((t, i) => {
                const isCancelled = t.key === 'cancelled';
                return (
                  <li key={t.key} className="flex gap-3.5">
                    <div className="flex flex-col items-center">
                      <span
                        className={cn(
                          'w-[30px] h-[30px] rounded-full border-3 border-velvet-plum flex items-center justify-center shrink-0',
                          isCancelled
                            ? 'bg-white border-dashed text-velvet-plum'
                            : t.done
                              ? 'bg-velvet-purple text-white'
                              : 'bg-white text-velvet-plum'
                        )}
                      >
                        {isCancelled ? (
                          <X className="w-4 h-4" strokeWidth={2.75} aria-hidden="true" />
                        ) : (
                          t.done && <Check className="w-4 h-4" strokeWidth={2.75} aria-hidden="true" />
                        )}
                      </span>
                      {i < o.timeline.length - 1 && (
                        <span
                          aria-hidden="true"
                          className={cn(
                            'w-0 border-l-3 flex-1 min-h-6 my-1',
                            t.done ? 'border-velvet-plum' : 'border-dashed border-velvet-plum/40'
                          )}
                        />
                      )}
                    </div>
                    <div className="pb-5 pt-0.5">
                      <p
                        className={cn(
                          'text-sm sm:text-base font-bold leading-snug',
                          t.done || isCancelled ? 'text-velvet-ink' : 'text-velvet-muted'
                        )}
                      >
                        {t.label}
                      </p>
                      {t.at && (
                        <p className="text-xs font-semibold text-velvet-muted mt-0.5">
                          {formatDate(t.at)}
                        </p>
                      )}
                    </div>
                  </li>
                );
              })}
            </ol>

            {o.tracking && (
              <div className="flex items-center gap-3.5 p-4 rounded-2xl bg-velvet-lavender border-2 border-dashed border-velvet-plum">
                <span className="w-10 h-10 rounded-full bg-velvet-golden border-2 border-velvet-plum text-velvet-plum flex items-center justify-center shrink-0">
                  <Truck className="w-5 h-5" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-extrabold text-velvet-plum">
                    {o.tracking.courier || 'Courier'} · AWB {o.tracking.awb}
                  </p>
                  {o.estimatedDelivery && (
                    <p className="text-xs font-semibold text-velvet-muted mt-0.5">
                      Expected {formatDateOnly(o.estimatedDelivery.from)} – {formatDateOnly(o.estimatedDelivery.to)}
                    </p>
                  )}
                </div>
              </div>
            )}

            <ul className="divide-y-2 divide-dashed divide-velvet-plum/20 border-t-2 border-b-2 border-dashed border-velvet-plum/25">
              {o.items.map((it, i) => (
                <li key={i} className="flex items-center gap-3.5 py-3.5">
                  <img
                    src={it.image || '/logo/215344079_padded_logo.png'}
                    alt=""
                    className="w-[52px] h-[52px] rounded-[14px] border-2 border-velvet-plum object-cover bg-velvet-lavender shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="font-display font-semibold text-base text-velvet-plum truncate">
                      {it.title}
                    </p>
                    <p className="text-xs text-velvet-muted">
                      {[it.variantLabel, it.engraving && `Engraving: ${it.engraving}`]
                        .filter(Boolean)
                        .join(' · ')}
                    </p>
                  </div>
                  <span className="text-sm font-extrabold text-velvet-plum shrink-0">
                    × {it.qty}
                  </span>
                </li>
              ))}
            </ul>

            <p className="text-[13px] font-semibold text-velvet-muted">
              Shipping to {o.shipTo?.city}, {o.shipTo?.state}
            </p>
          </StickerCard>
        )}
      </Container>
    </div>
  );
}
