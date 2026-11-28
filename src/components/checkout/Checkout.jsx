// src/components/checkout/Checkout.jsx  (guide §10.4)
//  1 GET /cart  2 addresses  3 POST /orders/quote  4 POST /orders {fromCart, addressId} → /payment/:id
import React, { useEffect, useRef, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, ChevronDown, ShoppingBag, MapPin, Plus, Check } from 'lucide-react';

import { createOrder, clearError } from '@/features/ordersSlice.js';
import { selectCart, fetchCart } from '@/features/cartSlice.js';
import api, { errMsg } from '@/services/api';
import usePageTitle from '@/hooks/usePageTitle';
import { formatPrice } from '@/utils/formatters';

import AddressForm from '@/components/account/AddressForm';
import CheckoutSteps from './CheckoutSteps';
import CheckoutSummary from './CheckoutSummary';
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
      .catch((e) => { setAddresses([]); setLocalError(errMsg(e)); });
  }, [dispatch]);

  // price preview whenever the cart changes (no side effects server-side)
  const sig = cart.items.map((i) => `${i.id}:${i.qty}`).join(',') + (cart.promo?.code || '');
  useEffect(() => {
    if (!cartLoaded || !cart.items.length) return undefined;
    let alive = true;
    api.post('/orders/quote', { fromCart: true })
      .then(({ data }) => alive && setQuote({ sig, breakdown: data.breakdown, discountCode: data.discountCode, error: '' }))
      .catch((e) => alive && setQuote({ sig, breakdown: null, discountCode: null, error: errMsg(e) }));
    return () => { alive = false; };
  }, [sig, cartLoaded]); // eslint-disable-line react-hooks/exhaustive-deps
  const quote = { ...quoteState, loading: quoteState.sig !== sig };

  const shownError = localError || (typeof error === 'string' ? error : '');
  useEffect(() => { if (shownError) errorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' }); }, [shownError]);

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
    return <div className="max-w-7xl mx-auto px-4 py-12 space-y-4" aria-busy="true"><Skeleton className="h-10 w-64" /><Skeleton className="h-64" /></div>;
  }

  if (!cart.items.length) {
    return (
      <div className="max-w-md mx-auto px-4 py-16 sm:py-24 text-center font-body space-y-4">
        <span className="mx-auto w-16 h-16 rounded-full bg-velvet-lavender text-velvet-purple flex items-center justify-center"><ShoppingBag className="w-7 h-7" /></span>
        <h1 className="font-display text-2xl sm:text-3xl">Your cart is empty</h1>
        <p className="text-sm text-velvet-muted">Add some handcrafted pieces before proceeding to checkout.</p>
        <Link to="/shop" className="inline-block mt-2 px-7 py-3.5 bg-velvet-purple hover:bg-velvet-purple-dark text-white rounded-lg text-xs font-semibold uppercase tracking-wider shadow-md">Browse Products</Link>
      </div>
    );
  }

  const blocked = !cart.canCheckout;
  const total = quote.breakdown?.total;
  const summary = <CheckoutSummary items={cart.items} breakdown={quote.breakdown} discountCode={quote.discountCode} loading={quote.loading} />;

  return (
    <div className="py-6 sm:py-8 font-body text-velvet-ink">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6 sm:space-y-8">
        <div className="space-y-4">
          <Link to="/cart" className="inline-flex items-center gap-1.5 text-xs text-velvet-muted hover:text-velvet-purple"><ArrowLeft className="w-3.5 h-3.5" /><span>Back to Cart</span></Link>
          <h1 className="font-display text-2xl sm:text-3xl">Secure <span className="font-accent italic text-velvet-purple">Checkout</span></h1>
          <CheckoutSteps current={1} />
        </div>

        {(shownError || quote.error || blocked) && (
          <div ref={errorRef} role="alert" className="p-4 bg-red-50 border border-red-200 rounded-xl flex justify-between items-start gap-3 text-xs text-red-800">
            <span>
              {shownError || quote.error || 'Some items in your cart need attention.'}{' '}
              {(quote.error || blocked) && <Link to="/cart" className="font-bold underline">Review cart</Link>}
            </span>
            {shownError && <button type="button" onClick={() => { setLocalError(''); dispatch(clearError()); }} aria-label="Dismiss error" className="font-bold">✕</button>}
          </div>
        )}

        <div className="lg:hidden bg-white border border-velvet-line rounded-2xl shadow-card overflow-hidden">
          <button type="button" onClick={() => setSummaryOpen((o) => !o)} aria-expanded={summaryOpen} className="w-full flex items-center justify-between gap-3 px-5 py-4 text-left">
            <span className="flex items-center gap-2 text-xs font-semibold text-velvet-purple"><ShoppingBag className="w-4 h-4" />{summaryOpen ? 'Hide' : 'Show'} order summary ({cart.items.length}) <ChevronDown className={`w-4 h-4 transition-transform ${summaryOpen ? 'rotate-180' : ''}`} /></span>
            <span className="font-display font-bold">{total ? formatPrice(total) : '…'}</span>
          </button>
          {summaryOpen && <div className="px-5 pb-5 pt-4 border-t border-velvet-line">{summary}</div>}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          <div className="lg:col-span-7 space-y-6">
            <section className="bg-white border border-velvet-line rounded-3xl p-5 sm:p-8 shadow-card space-y-5" aria-labelledby="addr-h">
              <h2 id="addr-h" className="font-display font-semibold text-lg pb-3 border-b border-velvet-line flex items-center gap-2"><MapPin className="w-4 h-4 text-velvet-purple" /> Delivery address</h2>

              {addresses.length > 0 && (
                <div role="radiogroup" aria-labelledby="addr-h" className="grid sm:grid-cols-2 gap-3">
                  {addresses.map((a) => {
                    const on = a._id === addressId;
                    return (
                      <button key={a._id} type="button" role="radio" aria-checked={on} onClick={() => { setAddressId(a._id); setAdding(false); }} className={`text-left p-4 rounded-2xl border-2 transition-colors text-xs space-y-1 ${on ? 'border-velvet-purple bg-velvet-lavender/50' : 'border-velvet-line hover:border-velvet-purple/50'}`}>
                        <span className="flex items-center justify-between"><span className="font-bold uppercase tracking-wider text-[10px] text-velvet-golden-dark">{a.label}{a.isDefault ? ' · Default' : ''}</span>{on && <Check className="w-4 h-4 text-velvet-purple" />}</span>
                        <span className="block font-semibold text-velvet-ink">{a.name}</span>
                        <span className="block text-velvet-muted">{a.street}, {a.city}, {a.state} {a.pincode}</span>
                        <span className="block text-velvet-muted">{a.phone}</span>
                      </button>
                    );
                  })}
                </div>
              )}

              {adding ? (
                <div className="pt-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-velvet-ink mb-3">New address</h3>
                  <AddressForm onSubmit={saveAddress} onCancel={addresses.length ? () => setAdding(false) : undefined} showLabel submitLabel="Save & use this address" />
                </div>
              ) : (
                addresses.length < 10 && <button type="button" onClick={() => setAdding(true)} className="inline-flex items-center gap-1.5 text-xs font-bold text-velvet-purple hover:underline"><Plus className="w-3.5 h-3.5" />Add a new address</button>
              )}
            </section>

            {cart.promo && (
              <p className={`text-xs px-4 py-3 rounded-xl border ${cart.promo.applied ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-amber-50 border-amber-200 text-amber-900'}`}>{cart.promo.message} · <Link to="/cart" className="underline font-semibold">change</Link></p>
            )}

            <div className="space-y-3">
              <div className="lg:hidden flex items-baseline justify-between text-xs"><span className="text-velvet-muted">Total</span><span className="font-display text-lg font-bold text-velvet-purple">{total ? formatPrice(total) : '…'}</span></div>
              <button type="button" onClick={placeOrder} disabled={placing || blocked || !!quote.error || quote.loading || !addressId} className="w-full py-4 px-6 bg-velvet-purple hover:bg-velvet-purple-dark text-white rounded-lg text-xs font-semibold uppercase tracking-wider shadow-md disabled:opacity-50 disabled:cursor-not-allowed">
                {placing ? 'Placing your order…' : 'Place order & pay with PayU'}
              </button>
              <p className="text-[11px] text-velvet-muted text-center">Stock is reserved for 15 minutes while you complete payment.</p>
            </div>
          </div>

          <aside className="hidden lg:block lg:col-span-5">
            <div className="bg-white border border-velvet-line rounded-3xl p-7 shadow-card space-y-5 sticky top-28">
              <h2 className="font-display font-semibold text-lg pb-3 border-b border-velvet-line">Order Summary</h2>
              {summary}
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
