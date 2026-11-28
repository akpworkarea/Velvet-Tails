// src/components/store/cart/CartPage.jsx – GET /api/cart + /api/cart/recommendations
import React, { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { ShoppingBag, ArrowLeft, ArrowRight, Gift, X } from 'lucide-react';

import { selectCart, selectCartBusy, selectCartItemCount, fetchCart, clearCart, clearCartNotice } from '@/features/cartSlice.js';
import useFetch from '@/hooks/useFetch';
import usePageTitle from '@/hooks/usePageTitle';
import api from '@/services/api';

import FreeShippingBar from './FreeShippingBar';
import CartLine from './CartLine';
import OrderSummary from './OrderSummary';
import PromoBox from './PromoBox';
import ProductCard from '../catalog/ProductCard';
import NewsletterStrip from '../ui/NewsletterStrip';
import Skeleton from '../ui/Skeleton';

export default function CartPage() {
  usePageTitle('Your Cart');
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const cart = useSelector(selectCart);
  const busy = useSelector(selectCartBusy);
  const authed = useSelector((s) => s.auth.isAuthenticated);
  const { loaded, error, notice } = useSelector((s) => s.cart);
  const count = useSelector(selectCartItemCount);

  // always show a fresh cart (prices/stock may have changed since last visit)
  useEffect(() => { if (authed) dispatch(fetchCart()); }, [authed, dispatch]);

  const recs = useFetch(async () => (authed ? (await api.get('/cart/recommendations', { params: { limit: 4 } })).data : { items: [] }), `recs:${authed}:${cart.items.map((i) => i.productId).join(',')}`);

  const checkout = () => navigate(authed ? '/checkout' : '/login', authed ? undefined : { state: { from: { pathname: '/checkout', search: '' } } });

  const crumbs = (
    <nav className="text-xs text-velvet-muted mb-4 flex items-center gap-2" aria-label="Breadcrumb">
      <Link to="/" className="hover:text-velvet-purple uppercase font-medium">Home</Link><span>/</span><span className="text-velvet-ink font-semibold uppercase">Shopping Bag</span>
    </nav>
  );

  if (authed && !loaded) {
    return <div className="max-w-7xl mx-auto px-4 py-12 space-y-4" aria-busy="true"><Skeleton className="h-10 w-64" /><Skeleton className="h-48" /><Skeleton className="h-48" /></div>;
  }

  if (cart.items.length === 0 && cart.saved.length === 0) {
    return (
      <div className="py-12 px-4 sm:px-6 lg:px-8 font-body max-w-7xl mx-auto">
        {crumbs}
        <div className="text-center py-20 bg-white rounded-3xl border border-velvet-line p-8 max-w-2xl mx-auto shadow-card space-y-5 my-8">
          <div className="w-16 h-16 mx-auto rounded-full bg-velvet-lavender flex items-center justify-center text-velvet-purple"><ShoppingBag className="w-8 h-8" /></div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold">Your cart is empty</h1>
          <p className="text-xs sm:text-sm text-velvet-muted max-w-md mx-auto">Discover tactile accessories, soothing beds, and hand-selected essentials crafted for everyday luxury.</p>
          {notice && <p role="status" className="text-xs text-amber-700">{notice}</p>}
          <Link to="/shop" className="inline-flex items-center gap-2 px-8 py-3.5 bg-velvet-purple hover:bg-velvet-purple-dark text-white rounded-xl text-xs font-bold uppercase tracking-wider shadow-md"><span>Explore The Collection</span><ArrowRight className="w-3.5 h-3.5" /></Link>
        </div>
        <NewsletterStrip />
      </div>
    );
  }

  return (
    <div className="py-8 px-4 sm:px-6 lg:px-8 font-body max-w-7xl mx-auto space-y-10 text-velvet-ink">
      <div>
        {crumbs}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-velvet-line">
          <div className="space-y-1">
            <p className="text-[10px] font-bold uppercase tracking-widest text-velvet-golden-dark">Atelier checkout</p>
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-display font-bold">Your Cart</h1>
            <p className="text-xs sm:text-sm text-velvet-muted">Review your selections before welcoming them into your home.</p>
          </div>
          <span className="self-start sm:self-auto inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-velvet-lavender text-velvet-purple font-bold text-xs border border-velvet-line"><ShoppingBag className="w-3.5 h-3.5" />{count} {count === 1 ? 'item' : 'items'}</span>
        </div>
      </div>

      {(error || notice) && (
        <div role="alert" className="flex items-start justify-between gap-3 p-4 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
          <span>{error || notice}</span>
          <button type="button" aria-label="Dismiss" onClick={() => dispatch(clearCartNotice())}><X className="w-4 h-4" /></button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        <div className="lg:col-span-7 xl:col-span-8 space-y-6">
          <FreeShippingBar summary={cart.summary} />

          {cart.items.length > 0 && (
            <div className="bg-white border border-velvet-line rounded-3xl px-6 sm:px-8 shadow-card">
              <div className="hidden sm:flex justify-between py-4 border-b border-velvet-line text-[10px] font-bold uppercase tracking-wider text-velvet-muted"><span>Product &amp; details</span><span>Quantity / Subtotal</span></div>
              <div className="divide-y divide-velvet-line">{cart.items.map((l) => <CartLine key={l.id} line={l} />)}</div>
              <div className="py-3 border-t border-velvet-line text-right">
                <button type="button" disabled={busy} onClick={() => window.confirm('Remove everything from your cart?') && dispatch(clearCart())} className="text-[11px] text-velvet-muted hover:text-red-600 underline disabled:opacity-50">Clear cart</button>
              </div>
            </div>
          )}

          {cart.saved.length > 0 && (
            <div className="bg-white border border-velvet-line rounded-3xl px-6 sm:px-8 shadow-card">
              <h2 className="pt-6 font-display font-bold text-lg">Saved for later ({cart.saved.length})</h2>
              <div className="divide-y divide-velvet-line">{cart.saved.map((l) => <CartLine key={l.id} line={l} saved />)}</div>
            </div>
          )}

          <div className="bg-white border border-velvet-line rounded-3xl p-6 shadow-card space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1 w-full sm:w-auto">
                <span className="text-[10px] font-bold uppercase tracking-widest text-velvet-golden-dark block">Have a promo code?</span>
                <PromoBox promo={cart.promo} />
              </div>
              <Link to="/shop" className="inline-flex items-center gap-1.5 text-xs font-bold text-velvet-purple hover:underline"><ArrowLeft className="w-3.5 h-3.5" /><span>Continue Shopping</span></Link>
            </div>
          </div>

          <div className="bg-velvet-lavender/60 border border-velvet-line rounded-3xl p-6 sm:p-7 flex items-start gap-4 shadow-card">
            <div className="w-12 h-12 rounded-2xl bg-velvet-plum text-white flex items-center justify-center shrink-0"><Gift className="w-6 h-6 text-velvet-golden" /></div>
            <div className="space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-widest text-velvet-golden-dark block">The Velvet Tails promise</span>
              <h4 className="font-display font-bold text-base">Thoughtfully packed, beautifully delivered</h4>
              <p className="text-xs text-velvet-muted leading-relaxed max-w-lg">Each selection is carefully packed at our atelier before it makes its way to you.</p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 xl:col-span-4"><div className="lg:sticky lg:top-28"><OrderSummary cart={cart} onCheckout={checkout} busy={busy} /></div></div>
      </div>

      {recs.data?.items?.length > 0 && (
        <section className="pt-16 border-t border-velvet-line space-y-6">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-widest text-velvet-golden-dark">Harmonious pairings</p>
            <h3 className="text-2xl sm:text-3xl font-display font-bold">Complete Your Pet’s <span className="font-accent italic text-velvet-purple">Set</span></h3>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">{recs.data.items.map((p) => <ProductCard key={p._id} product={p} />)}</div>
        </section>
      )}
      <NewsletterStrip />
    </div>
  );
}
