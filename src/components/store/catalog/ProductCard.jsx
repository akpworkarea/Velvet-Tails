// Hanging pet-tag product card preserving API cart, wishlist, badge, and price behaviour; props: { product, compact = false, tilt = 'auto' }.
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingCart, Heart, Star, Check, SlidersHorizontal, Bell, PawPrint } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';

import { addToCart, selectCartItems } from '@/features/cartSlice';
import { toggleWishlist, selectIsWished } from '@/features/wishlistSlice';
import { formatPrice } from '@/utils/formatters';
import { FEATURES } from '@/config/storeRules';
import { toast } from '@/utils/toast';
import { cn } from '@/utils/cn';
import { recipes } from '@/theme/recipes';

const MAX_PER_ITEM = 10; // server cap is Settings.maxQtyPerItem – the cart reports the real limit

const TILT_MAP = {
  auto: 'motion-safe:odd:-rotate-1 motion-safe:even:rotate-1 lg:odd:-rotate-[1.5deg] lg:even:rotate-[1.5deg] lg:hover:rotate-0',
  left: 'motion-safe:-rotate-1 lg:-rotate-[1.5deg] lg:hover:rotate-0',
  right: 'motion-safe:rotate-1 lg:rotate-[1.5deg] lg:hover:rotate-0',
  none: '',
};

export default function ProductCard({ product, compact = false, tilt = 'auto' }) {
  const dispatch = useDispatch();
  const wished = useSelector((s) => selectIsWished(s, product?._id));
  const cartItems = useSelector(selectCartItems);

  const [added, setAdded] = useState(false);
  const [busy, setBusy] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);
  useEffect(() => {
    if (!added) return undefined;
    const t = setTimeout(() => setAdded(false), 1400);
    return () => clearTimeout(t);
  }, [added]);

  if (!product) return null;

  const link = `/products/${product.slug || product._id}`;
  const image = product.images?.[0]?.url || '';
  const showImage = Boolean(image) && !imgFailed;
  const soldOut = product.inStock === false;
  const hasVariants = !!product.hasVariants;
  const hasDiscount = (product.discountPercent || 0) > 0 && product.originalPrice > product.price;

  // Badges (guide §4.3): Sold out > Bestseller > New > -x% > free labels
  const badge = soldOut
    ? { text: 'Sold out', cls: 'bg-velvet-ink text-white border-velvet-plum' }
    : product.isBestseller
      ? { text: 'Bestseller', cls: 'bg-velvet-purple text-white border-velvet-plum' }
      : product.isNewArrival
        ? { text: 'New', cls: 'bg-velvet-golden text-velvet-plum border-velvet-plum' }
        : hasDiscount
          ? { text: `-${product.discountPercent}%`, cls: 'bg-velvet-purple text-white border-velvet-plum' }
          : product.badges?.[0]
            ? { text: product.badges[0], cls: 'bg-velvet-lavender-deep text-velvet-plum border-velvet-plum' }
            : null;

  const inCartQty = cartItems.filter((i) => i.productId === product._id).reduce((t, i) => t + i.qty, 0);
  const cap = Math.min(product.inventory ?? MAX_PER_ITEM, MAX_PER_ITEM);
  const atLimit = !hasVariants && !soldOut && inCartQty >= cap;

  const handleAdd = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (busy || atLimit) return;
    setBusy(true);
    const res = await dispatch(addToCart({ product, quantity: 1 }));
    setBusy(false);
    if (addToCart.fulfilled.match(res)) {
      setAdded(true);
    } else {
      toast.error(res.payload || 'Could not add to cart');
    }
  };

  const handleWish = (e) => {
    e.preventDefault();
    e.stopPropagation();
    dispatch(toggleWishlist(product._id));
  };

  let action;
  if (soldOut) action = { label: 'Notify me', Icon: Bell, to: link, variant: 'ghost' };
  else if (hasVariants || product.personalizable) action = { label: hasVariants ? 'Select options' : 'Personalise', Icon: SlidersHorizontal, to: link, variant: 'outline' };
  else action = { label: atLimit ? 'Max in cart' : added ? 'Added' : 'Add to Cart', Icon: added ? Check : ShoppingCart, onClick: handleAdd, disabled: atLimit || busy };

  const btnBase = cn(
    'w-full min-h-[44px] py-2.5 px-3 rounded-full border-3 border-velvet-plum text-xs font-extrabold uppercase tracking-wider flex items-center justify-center gap-2',
    recipes.stickerInteractive,
    recipes.focusRing
  );
  const btnCls = action.disabled
    ? 'bg-velvet-line text-velvet-muted cursor-not-allowed shadow-none'
    : action.variant === 'outline'
      ? 'bg-white text-velvet-plum hover:bg-velvet-lavender shadow-sticker-sm'
      : action.variant === 'ghost'
        ? 'bg-velvet-lavender text-velvet-plum hover:bg-velvet-lavender-deep shadow-sticker-sm'
        : added
          ? 'bg-emerald-600 text-white shadow-sticker-sm'
          : 'bg-velvet-purple text-white hover:bg-velvet-purple-dark shadow-sticker-sm';

  const short = product.shortDescription || '';

  return (
    <Link
      to={link}
      className={cn(
        'group flex flex-col h-full bg-white rounded-tag-sm md:rounded-tag border-3 border-velvet-plum shadow-sticker-sm md:shadow-sticker font-body',
        'motion-safe:transition-transform duration-base ease-out motion-safe:hover:-translate-y-0.5',
        !compact && (TILT_MAP[tilt] || TILT_MAP.auto),
        recipes.focusRing
      )}
    >
      {/* Hanging tag punch-hole */}
      <span
        aria-hidden="true"
        className="mx-auto mt-3 mb-2 w-5 h-5 shrink-0 rounded-full border-3 border-velvet-plum bg-velvet-page"
      />

      <div className={cn('px-3 sm:px-3.5', compact && 'px-2.5')}>
        <div className="relative aspect-square rounded-[20px] border-2 border-velvet-plum bg-velvet-lavender overflow-hidden">
          {showImage ? (
            <img
              src={image}
              alt={product.title}
              loading="lazy"
              decoding="async"
              onError={() => setImgFailed(true)}
              className={cn(
                'w-full h-full object-cover motion-safe:group-hover:scale-105 motion-safe:transition-transform duration-slow',
                soldOut && 'opacity-70'
              )}
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-velvet-purple/40" aria-hidden="true">
              <PawPrint className="w-12 h-12" strokeWidth={1.75} />
            </div>
          )}

          {badge && (
            <span
              className={cn(
                'absolute top-2 left-2 px-2.5 py-0.5 rounded-full border-2 text-xs font-extrabold uppercase tracking-wider',
                badge.cls
              )}
            >
              {badge.text}
            </span>
          )}

          {FEATURES.wishlist && (
            <button
              type="button"
              onClick={handleWish}
              aria-pressed={!!wished}
              aria-label={wished ? 'Remove from wishlist' : 'Add to wishlist'}
              className={cn(
                'absolute top-1.5 right-1.5 w-11 h-11 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full border-2 border-velvet-plum transition-colors',
                recipes.focusRing,
                wished ? 'bg-velvet-purple text-white' : 'bg-white text-velvet-plum hover:bg-velvet-lavender'
              )}
            >
              <Heart className={cn('w-4 h-4', wished && 'fill-current')} />
            </button>
          )}

          {!soldOut && product.lowStock && (
            <div className="absolute bottom-2 inset-x-2">
              <div className="bg-red-50 border-2 border-velvet-plum rounded-full px-2.5 py-0.5 text-center">
                <span className="text-xs font-extrabold text-red-700 uppercase tracking-wider">
                  Only {product.inventory} left
                </span>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className={cn('flex flex-col flex-1 items-center text-center', compact ? 'p-3 space-y-1.5' : 'p-3.5 sm:p-4 space-y-2')}>
        {product.reviewCount > 0 && (
          <div className="flex items-center justify-center gap-1" aria-label={`Rated ${product.rating} out of 5`}>
            {[1, 2, 3, 4, 5].map((i) => (
              <Star
                key={i}
                className={cn(
                  'w-3.5 h-3.5',
                  i <= Math.round(product.rating) ? 'text-velvet-golden fill-velvet-golden' : 'text-velvet-line fill-velvet-line'
                )}
              />
            ))}
            <span className="text-xs text-velvet-muted font-bold ml-0.5">({product.reviewCount})</span>
          </div>
        )}

        <h3 className={cn('font-display font-semibold text-velvet-plum group-hover:text-velvet-purple transition-colors line-clamp-2', compact ? 'text-sm' : 'text-base')}>
          {product.title}
        </h3>

        {!compact && short && (
          <p className="text-xs text-velvet-muted leading-relaxed line-clamp-2">{short}</p>
        )}

        {product.swatches?.length > 0 && (
          <div className="flex items-center justify-center gap-1.5" aria-label="Available colours">
            {product.swatches.slice(0, 5).map((s) => (
              <span
                key={s.name}
                title={s.name}
                className={cn('w-4 h-4 rounded-full border-2 border-velvet-plum', !s.hex && 'bg-velvet-lavender-deep')}
                style={s.hex ? { backgroundColor: s.hex } : undefined}
              />
            ))}
            {product.swatches.length > 5 && (
              <span className="text-xs text-velvet-muted font-bold">+{product.swatches.length - 5}</span>
            )}
          </div>
        )}

        <div className="flex items-center justify-center flex-wrap gap-x-2 gap-y-1 mt-auto pt-1">
          <span className="font-display font-semibold text-base text-velvet-purple">
            {product.priceFrom ? `From ${formatPrice(product.priceFrom)}` : formatPrice(product.price)}
          </span>
          {hasDiscount && !product.priceFrom && (
            <>
              <span className="text-xs text-velvet-muted line-through">{formatPrice(product.originalPrice)}</span>
              <span className="inline-block px-2 py-0.5 rounded-full border-2 border-velvet-plum text-xs font-extrabold text-velvet-plum bg-velvet-golden">
                {product.discountPercent}% OFF
              </span>
            </>
          )}
        </div>

        <div className="w-full pt-1">
          {action.to ? (
            <span className={cn(btnBase, btnCls)}>
              <action.Icon className="w-4 h-4" />
              {action.label}
            </span>
          ) : (
            <button
              type="button"
              onClick={action.onClick}
              disabled={action.disabled}
              aria-live="polite"
              className={cn(btnBase, btnCls)}
            >
              <action.Icon className="w-4 h-4" />
              {action.label}
            </button>
          )}
        </div>
      </div>
    </Link>
  );
}
