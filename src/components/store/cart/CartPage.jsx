// Shopping cart page (GET /api/cart + /api/cart/recommendations); no props.
import React, { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { ShoppingBag, ArrowLeft, ArrowRight, Gift } from 'lucide-react';

import { selectCart, selectCartBusy, selectCartItemCount, fetchCart, clearCart, clearCartNotice } from '@/features/cartSlice.js';
import useFetch from '@/hooks/useFetch';
import usePageTitle from '@/hooks/usePageTitle';
import api from '@/services/api';
import { cn } from '@/utils/cn';
import { recipes } from '@/theme/recipes';

import FreeShippingBar from './FreeShippingBar';
import CartLine from './CartLine';
import OrderSummary from './OrderSummary';
import PromoBox from './PromoBox';
import ProductCard from '../catalog/ProductCard';
import Breadcrumbs from '../ui/Breadcrumbs';
import StickerCard from '../ui/StickerCard';
import InlineAlert from '../ui/InlineAlert';
import SectionHeading from '../ui/SectionHeading';
import Reveal from '../ui/Reveal';
import NewsletterStrip from '../ui/NewsletterStrip';
import Skeleton from '../ui/Skeleton';

const CRUMBS = [{ label: 'Home', to: '/' }, { label: 'Shopping Bag' }];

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
  useEffect(() => {
    if (authed) dispatch(fetchCart());
  }, [authed, dispatch]);

  const recs = useFetch(
    async () => (authed ? (await api.get('/cart/recommendations', { params: { limit: 4 } })).data : { items: [] }),
    `recs:${authed}:${cart.items.map((i) => i.productId).join(',')}`
  );

  const checkout = () =>
    navigate(authed ? '/checkout' : '/login', authed ? undefined : { state: { from: { pathname: '/checkout', search: '' } } });

  if (authed && !loaded) {
    return (
      <div className={cn(recipes.container, 'py-8 md:py-10 space-y-6')} aria-busy="true">
        <Skeleton className="h-5 w-40 rounded-full" />
        <Skeleton className="h-12 w-72" />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-10">
          <div className="lg:col-span-7 xl:col-span-8 space-y-6">
            <Skeleton className="h-24" rounded="rounded-card" />
            <Skeleton className="h-56" rounded="rounded-card" />
          </div>
          <div className="lg:col-span-5 xl:col-span-4">
            <Skeleton className="h-80" rounded="rounded-card" />
          </div>
        </div>
      </div>
    );
  }

  if (cart.items.length === 0 && cart.saved.length === 0) {
    return (
      <div className={cn(recipes.container, 'py-8 md:py-10 font-body text-velvet-ink space-y-8')}>
        <Breadcrumbs items={CRUMBS} />

        <StickerCard
          fill="white"
          shadow="lg"
          className="max-w-xl mx-auto p-8 md:p-11 text-center space-y-5 my-4"
        >
          <div className="w-[72px] h-[72px] mx-auto rounded-full bg-velvet-golden border-3 border-velvet-plum flex items-center justify-center text-velvet-plum">
            <ShoppingBag className="w-8 h-8" strokeWidth={2.25} aria-hidden="true" />
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-velvet-plum">Your cart is empty</h1>
          <p className="text-sm sm:text-base text-velvet-muted max-w-md mx-auto leading-relaxed">
            Discover tactile accessories, soothing beds, and hand-selected essentials crafted for everyday luxury.
          </p>
          {notice && (
            <InlineAlert tone="soft" role="status" className="text-left">
              {notice}
            </InlineAlert>
          )}
          <div className="pt-1">
            <Link
              to="/shop"
              className={cn(
                'inline-flex items-center justify-center gap-2 min-h-[52px] px-8 py-3 rounded-full bg-velvet-purple hover:bg-velvet-purple-dark text-white border-3 border-velvet-plum shadow-sticker-sm text-sm font-extrabold uppercase tracking-wider',
                recipes.stickerInteractive,
                recipes.focusRing
              )}
            >
              <span>Browse the Shop</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
        </StickerCard>

        <NewsletterStrip className="px-0" />
      </div>
    );
  }

  return (
    <div className={cn(recipes.container, 'py-6 md:py-10 font-body space-y-8 md:space-y-10 text-velvet-ink')}>
      <div>
        <Breadcrumbs items={CRUMBS} />
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b-2 border-dashed border-velvet-plum">
          <div className="space-y-1.5">
            <p className={recipes.eyebrow}>Atelier checkout</p>
            <h1 className="font-display font-bold text-[34px] md:text-[42px] lg:text-[52px] leading-[1.08] text-velvet-plum">
              Your{' '}
              <span className="inline-block bg-velvet-golden text-velvet-plum px-3 py-0.5 rounded-2xl border-2 border-velvet-plum -rotate-2">
                Cart
              </span>
            </h1>
            <p className="text-sm sm:text-base text-velvet-muted">
              Review your selections before welcoming them into your home.
            </p>
          </div>

          <span className="self-start sm:self-auto inline-flex items-center gap-2 px-4 py-2 rounded-full bg-velvet-lavender-deep text-velvet-plum font-extrabold text-xs sm:text-sm border-3 border-velvet-plum shrink-0 tabular-nums">
            <ShoppingBag className="w-4 h-4" aria-hidden="true" />
            <span>
              {count} {count === 1 ? 'item' : 'items'}
            </span>
          </span>
        </div>
      </div>

      {(error || notice) && (
        <InlineAlert
          tone="soft"
          role="alert"
          onDismiss={() => dispatch(clearCartNotice())}
          dismissLabel="Dismiss"
        >
          {error || notice}
        </InlineAlert>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-8 xl:gap-10 items-start">
        <div className="lg:col-span-7 xl:col-span-8 space-y-6">
          <FreeShippingBar summary={cart.summary} />

          {cart.items.length > 0 && (
            <StickerCard fill="white" shadow="md" className="px-[18px] md:px-6 lg:px-7">
              <div className="hidden sm:flex justify-between py-4 border-b-2 border-dashed border-velvet-plum text-xs font-extrabold uppercase tracking-wider text-velvet-muted">
                <span>Product &amp; details</span>
                <span>Quantity / Subtotal</span>
              </div>
              <div className="divide-y-2 divide-dashed divide-velvet-lavender-deep">
                {cart.items.map((l) => (
                  <CartLine key={l.id} line={l} />
                ))}
              </div>
              <div className="py-2 border-t-2 border-dashed border-velvet-lavender-deep text-right">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => window.confirm('Remove everything from your cart?') && dispatch(clearCart())}
                  className={cn(
                    'min-h-[44px] px-2 text-xs sm:text-[13px] font-bold text-velvet-muted hover:text-velvet-plum underline underline-offset-4 disabled:opacity-50 rounded',
                    recipes.focusRing
                  )}
                >
                  Clear cart
                </button>
              </div>
            </StickerCard>
          )}

          {cart.saved.length > 0 && (
            <StickerCard fill="white" shadow="md" className="px-[18px] md:px-6 lg:px-7">
              <h2 className="pt-5 pb-3 font-display font-bold text-lg sm:text-xl text-velvet-plum border-b-2 border-dashed border-velvet-lavender-deep">
                Saved for later ({cart.saved.length})
              </h2>
              <div className="divide-y-2 divide-dashed divide-velvet-lavender-deep">
                {cart.saved.map((l) => (
                  <CartLine key={l.id} line={l} saved />
                ))}
              </div>
            </StickerCard>
          )}

          <StickerCard fill="white" shadow="md" className="p-[18px] md:p-6">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div className="space-y-2 w-full md:flex-1">
                <span className={recipes.eyebrow}>Have a promo code?</span>
                <PromoBox promo={cart.promo} />
              </div>
              <Link
                to="/shop"
                className={cn(
                  'self-start md:self-auto inline-flex items-center gap-2 min-h-[44px] text-sm font-extrabold text-velvet-plum hover:text-velvet-purple underline underline-offset-4 shrink-0 rounded px-1',
                  recipes.focusRing
                )}
              >
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                <span>Continue Shopping</span>
              </Link>
            </div>
          </StickerCard>

          <StickerCard fill="lavenderDeep" shadow="md" className="p-[18px] md:p-6 flex items-start gap-4">
            <div className="w-12 h-12 rounded-2xl bg-velvet-plum border-2 border-velvet-plum text-velvet-golden flex items-center justify-center shrink-0">
              <Gift className="w-6 h-6" aria-hidden="true" />
            </div>
            <div className="space-y-1">
              <span className={recipes.eyebrow}>The Velvet Tails promise</span>
              <h4 className="font-display font-bold text-base sm:text-lg text-velvet-plum">
                Thoughtfully packed, beautifully delivered
              </h4>
              <p className="text-xs sm:text-sm text-velvet-muted leading-relaxed max-w-lg">
                Each selection is carefully packed at our atelier before it makes its way to you.
              </p>
            </div>
          </StickerCard>
        </div>

        <div className="lg:col-span-5 xl:col-span-4 lg:sticky lg:top-28">
          <OrderSummary cart={cart} onCheckout={checkout} busy={busy} />
        </div>
      </div>

      {recs.data?.items?.length > 0 && (
        <section className="pt-10 border-t-2 border-dashed border-velvet-plum space-y-6">
          <SectionHeading
            eyebrow="Harmonious pairings"
            title="Complete Your Pet’s"
            accent="Set"
            align="left"
            className="mb-4 md:mb-6"
          />
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
            {recs.data.items.map((p, idx) => (
              <Reveal key={p._id} index={idx}>
                <ProductCard product={p} />
              </Reveal>
            ))}
          </div>
        </section>
      )}

      <NewsletterStrip className="px-0" />
    </div>
  );
}
