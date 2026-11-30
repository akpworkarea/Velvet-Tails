// Checkout page: cart + addresses + /orders/quote + /orders → /payment/:id; no props.
import React, { useEffect, useRef, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, ChevronDown, ShoppingBag, MapPin, Plus } from 'lucide-react';

import { createOrder, clearError } from '@/features/ordersSlice.js';
import { selectCart, fetchCart } from '@/features/cartSlice.js';
import api, { errMsg } from '@/services/api';
import usePageTitle from '@/hooks/usePageTitle';
import { formatPrice } from '@/utils/formatters';
import { cn } from '@/utils/cn';
import { recipes } from '@/theme/recipes';

import AddressForm from '@/components/account/AddressForm';
import CheckoutSteps from './CheckoutSteps';
import CheckoutSummary from './CheckoutSummary';
import StickerCard from '@/components/store/ui/StickerCard';
import SelectableCard from '@/components/store/ui/SelectableCard';
import PromoChip from '@/components/store/ui/PromoChip';
import InlineAlert from '@/components/store/ui/InlineAlert';
import Skeleton from '@/components/store/ui/Skeleton';

export default function Checkout() {
  usePageTitle('Checkout');
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const cart = useSelector(selectCart);
  const cartLoaded = useSelector((s) => s.cart.loaded);
  const { isLoading: placing, error } = useSelector((s) => s.orders);

  const [addresses, setAddresses] = useState(null);
  const [addressId, setAddressId] = useState('');
  const [adding, setAdding] = useState(false);
  const [quoteState, setQuote] = useState({ sig: null, breakdown: null, discountCode: null, error: '' });
  const [summaryOpen, setSummaryOpen] = useState(false);
  const [localError, setLocalError] = useState('');
  const submitting = useRef(false); // hard guard against double-click → duplicate pending orders
  const errorRef = useRef(null);

  // fresh cart + addresses
  useEffect(() => {
    dispatch(fetchCart());
    dispatch(clearError());
    api.get('/account/addresses')
      .then(({ data }) => {
        setAddresses(data.addresses);
        setAddressId((cur) => cur || (data.addresses.find((a) => a.isDefault) || data.addresses[0])?._id || '');
        if (!data.addresses.length) setAdding(true);
      })
      .catch((e) => {
        setAddresses([]);
        setLocalError(errMsg(e));
      });
  }, [dispatch]);

  // price preview whenever the cart changes (no side effects server-side)
  const sig = cart.items.map((i) => `${i.id}:${i.qty}`).join(',') + (cart.promo?.code || '');
  useEffect(() => {
    if (!cartLoaded || !cart.items.length) return undefined;
    let alive = true;
    api.post('/orders/quote', { fromCart: true })
      .then(({ data }) => alive && setQuote({ sig, breakdown: data.breakdown, discountCode: data.discountCode, error: '' }))
      .catch((e) => alive && setQuote({ sig, breakdown: null, discountCode: null, error: errMsg(e) }));
    return () => {
      alive = false;
    };
  }, [sig, cartLoaded]); // eslint-disable-line react-hooks/exhaustive-deps
  const quote = { ...quoteState, loading: quoteState.sig !== sig };

  const shownError = localError || (typeof error === 'string' ? error : '');
  useEffect(() => {
    if (shownError) errorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, [shownError]);

  const saveAddress = async (payload) => {
    const { data } = await api.post('/account/addresses', payload);
    setAddresses(data.addresses);
    setAddressId(data.address._id);
    setAdding(false);
  };

  const placeOrder = async () => {
    if (submitting.current || placing) return;
    if (!addressId) return setLocalError('Please choose or add a delivery address.');
    submitting.current = true;
    setLocalError('');
    const res = await dispatch(createOrder({ fromCart: true, addressId }));
    if (createOrder.fulfilled.match(res)) {
      // the cart is only cleared by the server once payment succeeds
      navigate(`/payment/${res.payload.order._id}`);
    } else {
      submitting.current = false;
    }
  };

  if (!cartLoaded || addresses === null) {
    return (
      <div className={cn(recipes.container, 'py-8 md:py-10 space-y-6')} aria-busy="true">
        <Skeleton className="h-5 w-32 rounded-full" />
        <Skeleton className="h-12 w-72" />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-10">
          <div className="lg:col-span-7 space-y-6">
            <Skeleton className="h-72" rounded="rounded-card" />
            <Skeleton className="h-16" rounded="rounded-full" />
          </div>
          <div className="lg:col-span-5">
            <Skeleton className="h-80" rounded="rounded-card" />
          </div>
        </div>
      </div>
    );
  }

  if (!cart.items.length) {
    return (
      <div className={cn(recipes.container, 'py-12 md:py-20 font-body text-velvet-ink')}>
        <StickerCard fill="white" shadow="lg" className="max-w-lg mx-auto p-8 md:p-11 text-center space-y-5">
          <span className="mx-auto w-[72px] h-[72px] rounded-full bg-velvet-golden border-3 border-velvet-plum text-velvet-plum flex items-center justify-center">
            <ShoppingBag className="w-8 h-8" strokeWidth={2.25} aria-hidden="true" />
          </span>
          <h1 className="font-display font-bold text-2xl sm:text-3xl text-velvet-plum">Your cart is empty</h1>
          <p className="text-sm sm:text-base text-velvet-muted">
            Add some handcrafted pieces before proceeding to checkout.
          </p>
          <div className="pt-1">
            <Link
              to="/shop"
              className={cn(
                'inline-flex items-center justify-center min-h-[52px] px-8 py-3 rounded-full bg-velvet-purple hover:bg-velvet-purple-dark text-white border-3 border-velvet-plum shadow-sticker-sm text-sm font-extrabold uppercase tracking-wider',
                recipes.stickerInteractive,
                recipes.focusRing
              )}
            >
              Browse Products
            </Link>
          </div>
        </StickerCard>
      </div>
    );
  }

  const blocked = !cart.canCheckout;
  const total = quote.breakdown?.total;
  const summary = <CheckoutSummary items={cart.items} breakdown={quote.breakdown} discountCode={quote.discountCode} loading={quote.loading} />;

  return (
    <div className="py-6 md:py-10 font-body text-velvet-ink">
      <div className={cn(recipes.container, 'space-y-6 md:space-y-8')}>
        <div className="space-y-3">
          <Link
            to="/cart"
            className={cn(
              'inline-flex items-center gap-2 min-h-[44px] text-sm font-extrabold text-velvet-plum hover:text-velvet-purple underline underline-offset-4 rounded px-1 -ml-1',
              recipes.focusRing
            )}
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Back to Cart</span>
          </Link>

          <h1 className="font-display font-bold text-[34px] md:text-[42px] lg:text-[48px] leading-[1.08] text-velvet-plum">
            Secure{' '}
            <span className="inline-block bg-velvet-golden text-velvet-plum px-3 py-0.5 rounded-2xl border-2 border-velvet-plum -rotate-2">
              Checkout
            </span>
          </h1>

          <CheckoutSteps current={1} />
        </div>

        {(shownError || quote.error || blocked) && (
          <InlineAlert
            ref={errorRef}
            tone="error"
            role="alert"
            onDismiss={
              shownError
                ? () => {
                    setLocalError('');
                    dispatch(clearError());
                  }
                : undefined
            }
            dismissLabel="Dismiss error"
          >
            <span>
              {shownError || quote.error || 'Some items in your cart need attention.'}{' '}
              {(quote.error || blocked) && (
                <Link
                  to="/cart"
                  className={cn('font-extrabold underline underline-offset-2 text-velvet-purple hover:text-velvet-plum rounded', recipes.focusRing)}
                >
                  Review cart
                </Link>
              )}
            </span>
          </InlineAlert>
        )}

        <div className="lg:hidden space-y-3">
          <button
            type="button"
            onClick={() => setSummaryOpen((o) => !o)}
            aria-expanded={summaryOpen}
            className={cn(
              'w-full min-h-[56px] px-5 py-3 rounded-full bg-white border-3 border-velvet-plum shadow-sticker-sm flex items-center justify-between gap-3 text-left',
              recipes.focusRing
            )}
          >
            <span className="flex items-center gap-2 text-sm font-extrabold text-velvet-plum">
              <ShoppingBag className="w-4 h-4 text-velvet-purple shrink-0" aria-hidden="true" />
              <span>
                {summaryOpen ? 'Hide' : 'Show'} order summary ({cart.items.length})
              </span>
              <ChevronDown
                className={cn('w-4 h-4 text-velvet-plum motion-safe:transition-transform duration-200', summaryOpen && 'rotate-180')}
                aria-hidden="true"
              />
            </span>
            <span className="font-display text-lg font-bold text-velvet-purple tabular-nums">
              {total ? formatPrice(total) : '…'}
            </span>
          </button>

          {summaryOpen && (
            <StickerCard fill="white" shadow="md" className="p-5 md:p-6">
              {summary}
            </StickerCard>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-10 items-start">
          <div className="lg:col-span-7 space-y-6">
            <StickerCard
              as="section"
              fill="white"
              shadow="md"
              className="p-[18px] md:p-6 lg:p-7 space-y-5"
              aria-labelledby="addr-h"
            >
              <div className="pb-4 border-b-2 border-dashed border-velvet-plum flex items-center gap-3">
                <span
                  aria-hidden="true"
                  className="w-10 h-10 rounded-full bg-velvet-golden border-3 border-velvet-plum text-velvet-plum flex items-center justify-center shrink-0"
                >
                  <MapPin className="w-5 h-5" strokeWidth={2.25} />
                </span>
                <h2 id="addr-h" className="font-display font-bold text-xl text-velvet-plum">
                  Delivery address
                </h2>
              </div>

              {addresses.length > 0 && (
                <div role="radiogroup" aria-labelledby="addr-h" className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {addresses.map((a) => {
                    const on = a._id === addressId;
                    return (
                      <SelectableCard
                        key={a._id}
                        selected={on}
                        onClick={() => {
                          setAddressId(a._id);
                          setAdding(false);
                        }}
                      >
                        <span className="block pr-8 font-extrabold uppercase tracking-wider text-xs text-velvet-gold-ink">
                          {a.label}
                          {a.isDefault ? ' · Default' : ''}
                        </span>
                        <span className="block font-display font-bold text-base text-velvet-plum mt-1">
                          {a.name}
                        </span>
                        <span className="block text-xs sm:text-sm text-velvet-muted mt-1 leading-snug">
                          {a.street}, {a.city}, {a.state} {a.pincode}
                        </span>
                        <span className="block text-xs text-velvet-muted font-semibold mt-1 tabular-nums">
                          {a.phone}
                        </span>
                      </SelectableCard>
                    );
                  })}
                </div>
              )}

              {adding ? (
                <div className="pt-3 border-t-2 border-dashed border-velvet-lavender-deep">
                  <h3 className="text-xs font-extrabold uppercase tracking-wider text-velvet-plum mb-4">
                    New address
                  </h3>
                  <AddressForm
                    onSubmit={saveAddress}
                    onCancel={addresses.length ? () => setAdding(false) : undefined}
                    showLabel
                    submitLabel="Save & use this address"
                  />
                </div>
              ) : (
                addresses.length < 10 && (
                  <button
                    type="button"
                    onClick={() => setAdding(true)}
                    className={cn(
                      'min-h-[44px] inline-flex items-center gap-2.5 text-sm font-extrabold text-velvet-plum hover:text-velvet-purple group rounded pr-2',
                      recipes.focusRing
                    )}
                  >
                    <span
                      aria-hidden="true"
                      className="w-7 h-7 rounded-full bg-velvet-lavender border-2 border-velvet-plum flex items-center justify-center group-hover:bg-velvet-golden transition-colors"
                    >
                      <Plus className="w-4 h-4" strokeWidth={2.5} />
                    </span>
                    <span className="underline underline-offset-4">Add a new address</span>
                  </button>
                )
              )}
            </StickerCard>

            {cart.promo && (
              <PromoChip
                promo={cart.promo}
                action={
                  <Link
                    to="/cart"
                    className={cn(
                      'min-h-[44px] -my-2 inline-flex items-center px-1.5 font-extrabold underline text-velvet-plum hover:text-velvet-purple rounded',
                      recipes.focusRing
                    )}
                  >
                    change
                  </Link>
                }
              />
            )}

            <div className="space-y-3">
              <div className="lg:hidden flex items-baseline justify-between px-1">
                <span className="text-sm font-bold text-velvet-muted">Total</span>
                <span className="font-display text-2xl font-bold text-velvet-purple tabular-nums">
                  {total ? formatPrice(total) : '…'}
                </span>
              </div>

              <button
                type="button"
                onClick={placeOrder}
                disabled={placing || blocked || !!quote.error || quote.loading || !addressId}
                className={cn(
                  'w-full h-[56px] md:h-[60px] px-6 bg-velvet-purple hover:bg-velvet-purple-dark text-white border-3 border-velvet-plum rounded-full shadow-sticker text-sm sm:text-base font-extrabold uppercase tracking-wider flex items-center justify-center',
                  'disabled:opacity-50 disabled:shadow-none disabled:cursor-not-allowed disabled:transform-none',
                  recipes.stickerInteractive,
                  recipes.focusRing
                )}
              >
                {placing ? 'Placing your order…' : 'Place order & pay with PayU'}
              </button>

              <p className="text-[13px] text-velvet-muted text-center">
                Stock is reserved for 15 minutes while you complete payment.
              </p>
            </div>
          </div>

          <aside className="hidden lg:block lg:col-span-5 lg:sticky lg:top-28">
            <StickerCard fill="white" shadow="lg" className="p-7 space-y-5 shadow-sticker-lg">
              <h2 className="font-display font-bold text-xl text-velvet-plum pb-4 border-b-2 border-dashed border-velvet-plum">
                Order Summary
              </h2>
              {summary}
            </StickerCard>
          </aside>
        </div>
      </div>
    </div>
  );
}
