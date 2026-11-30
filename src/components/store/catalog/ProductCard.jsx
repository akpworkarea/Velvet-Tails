// Hanging pet-tag product card (and horizontal list row when compact); props: { product, compact = false, tilt = 'auto' }.
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingCart, Heart, Check, SlidersHorizontal, Bell } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';

import { addToCart, selectCartItems } from '@/features/cartSlice';
import { toggleWishlist, selectIsWished } from '@/features/wishlistSlice';
import { FEATURES } from '@/config/storeRules';
import { toast } from '@/utils/toast';
import { cn } from '@/utils/cn';
import { recipes } from '@/theme/recipes';
import ImageFrame from '../ui/ImageFrame';
import ProductBadge from '../ui/ProductBadge';
import RatingStars from '../ui/RatingStars';
import SwatchDots from '../ui/SwatchDots';
import PriceBlock from '../ui/PriceBlock';

const MAX_PER_ITEM = 10; // server cap is Settings.maxQtyPerItem – the cart reports the real limit

const TILT_MAP = {
  auto: 'motion-safe:odd:-rotate-[0.6deg] motion-safe:even:rotate-[0.6deg] md:odd:-rotate-1 md:even:rotate-1 hover:rotate-0',
  left: 'motion-safe:-rotate-[0.6deg] md:-rotate-1 hover:rotate-0',
  right: 'motion-safe:rotate-[0.6deg] md:rotate-1 hover:rotate-0',
  none: '',
};

export default function ProductCard({ product, compact = false, tilt = 'auto' }) {
  const dispatch = useDispatch();
  const wished = useSelector((s) => selectIsWished(s, product?._id));
  const cartItems = useSelector(selectCartItems);

  const [added, setAdded] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!added) return undefined;
    const t = setTimeout(() => setAdded(false), 1400);
    return () => clearTimeout(t);
  }, [added]);

  if (!product) return null;

  const link = `/products/${product.slug || product._id}`;
  const image = product.images?.[0]?.url || '';
  const soldOut = product.inStock === false;
  const hasVariants = !!product.hasVariants;
  const hasDiscount = (product.discountPercent || 0) > 0 && product.originalPrice > product.price;

  // Priority: Sold out > Bestseller > New > -x% > free label (1 badge max)
  const badge = soldOut
    ? { text: 'Sold out', variant: 'soldOut' }
    : product.isBestseller
      ? { text: 'Bestseller', variant: 'bestseller' }
      : product.isNewArrival
        ? { text: 'New', variant: 'new' }
        : hasDiscount
          ? { text: `-${product.discountPercent}%`, variant: 'discount' }
          : product.badges?.[0]
            ? { text: product.badges[0], variant: 'free' }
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
  if (soldOut) {
    action = { label: 'Notify me', Icon: Bell, to: link, variant: 'outline' };
  } else if (hasVariants || product.personalizable) {
    action = {
      label: hasVariants ? 'Select options' : 'Personalise',
      Icon: SlidersHorizontal,
      to: link,
      variant: 'outline',
    };
  } else {
    action = {
      label: atLimit ? 'Max in cart' : added ? 'Added' : 'Add to Cart',
      Icon: added ? Check : ShoppingCart,
      onClick: handleAdd,
      disabled: atLimit || busy,
    };
  }

  const btnBase = cn(
    'min-h-[48px] py-2.5 px-2.5 sm:px-4 rounded-full border-3 border-velvet-plum text-sm md:text-[15px] font-extrabold uppercase tracking-wider inline-flex items-center justify-center gap-1.5 sm:gap-2 leading-tight text-center',
    recipes.stickerInteractive,
    recipes.focusRing
  );

  const btnCls = action.disabled
    ? 'bg-velvet-lavender text-velvet-muted border-velvet-lavender-deep cursor-not-allowed shadow-none transform-none'
    : action.variant === 'outline'
      ? 'bg-white text-velvet-purple hover:bg-velvet-lavender shadow-sticker-sm'
      : added
        ? 'bg-velvet-golden text-velvet-plum shadow-sticker-sm'
        : 'bg-velvet-purple text-white hover:bg-velvet-purple-dark shadow-sticker-sm';

  const short = product.shortDescription || '';

  const renderAction = (fullWidth = true) =>
    action.to ? (
      <span className={cn(btnBase, btnCls, fullWidth ? 'w-full' : 'w-auto px-5 shrink-0')}>
        <action.Icon className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
        <span>{action.label}</span>
      </span>
    ) : (
      <button
        type="button"
        onClick={action.onClick}
        disabled={action.disabled}
        aria-live="polite"
        className={cn(btnBase, btnCls, fullWidth ? 'w-full' : 'w-auto px-5 shrink-0')}
      >
        <action.Icon className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
        <span>{action.label}</span>
      </button>
    );

  const wishBtn = FEATURES.wishlist && (
    <button
      type="button"
      onClick={handleWish}
      aria-pressed={!!wished}
      aria-label={wished ? 'Remove from wishlist' : 'Add to wishlist'}
      className={cn(
        'w-11 h-11 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full border-3 border-velvet-plum transition-colors duration-fast shrink-0',
        recipes.focusRing,
        wished ? 'bg-velvet-purple text-white' : 'bg-white text-velvet-plum hover:bg-velvet-lavender'
      )}
    >
      <Heart className={cn('w-4 h-4', wished && 'fill-current')} />
    </button>
  );

  if (compact) {
    return (
      <Link
        to={link}
        className={cn(
          'group flex flex-row items-stretch gap-3.5 sm:gap-5 p-3.5 sm:p-4 bg-white border-3 border-velvet-plum rounded-card shadow-sticker-sm md:shadow-sticker font-body',
          'transition-[transform,box-shadow] duration-200 ease-out motion-safe:hover:-translate-y-[2px] hover:shadow-sticker md:hover:shadow-sticker-lg',
          recipes.focusRing
        )}
      >
        <div className="relative w-28 h-28 sm:w-[140px] sm:h-[140px] shrink-0">
          <ImageFrame
            key={image}
            src={image}
            alt={product.title}
            aspect="square"
            radius="sm"
            className="w-full h-full rounded-[16px] md:rounded-[20px] border-2 border-velvet-plum"
            imgClassName={cn(
              'motion-safe:group-hover:scale-105 motion-safe:transition-transform duration-slow',
              soldOut && 'opacity-55'
            )}
          />
          {badge && <ProductBadge text={badge.text} variant={badge.variant} className="absolute top-2 left-2" />}
          {!soldOut && product.lowStock && (
            <div className="absolute bottom-1.5 inset-x-1.5">
              <div className="bg-velvet-golden border-2 border-velvet-plum rounded-full px-2 py-0.5 text-center">
                <span className="text-xs font-extrabold text-velvet-plum uppercase tracking-wider">
                  Only {product.inventory} left
                </span>
              </div>
            </div>
          )}
        </div>

        <div className="flex flex-col flex-1 min-w-0 justify-between gap-2">
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1 min-w-0">
              <RatingStars rating={product.rating} count={product.reviewCount} className="justify-start" />
              <h3 className="font-display font-semibold text-base md:text-[19px] leading-snug text-velvet-plum group-hover:text-velvet-purple transition-colors line-clamp-2">
                {product.title}
              </h3>
              {short && <p className="text-xs text-velvet-muted leading-relaxed line-clamp-2">{short}</p>}
              <SwatchDots swatches={product.swatches} className="justify-start pt-0.5" />
            </div>
            {wishBtn}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <PriceBlock
              price={product.price}
              originalPrice={product.originalPrice}
              priceFrom={product.priceFrom}
              discountPercent={product.discountPercent}
              align="left"
            />
            {renderAction(false)}
          </div>
        </div>
      </Link>
    );
  }

  return (
    <Link
      to={link}
      className={cn(
        'group relative flex flex-col h-full bg-white rounded-card border-3 border-velvet-plum shadow-sticker-sm md:shadow-sticker font-body pt-9 md:pt-[46px] px-3 pb-3.5 sm:px-3.5 sm:pb-4',
        'transition-[transform,box-shadow] duration-200 ease-out motion-safe:hover:-translate-y-[3px] hover:shadow-sticker md:hover:shadow-sticker-lg',
        TILT_MAP[tilt] || TILT_MAP.auto,
        recipes.focusRing
      )}
    >
      <span
        aria-hidden="true"
        className="absolute top-3 left-1/2 -translate-x-1/2 w-4 h-4 md:w-5 md:h-5 rounded-full border-3 border-velvet-plum bg-velvet-page"
      />

      <div className="relative">
        <ImageFrame
          key={image}
          src={image}
          alt={product.title}
          aspect="square"
          radius="sm"
          className="rounded-[16px] md:rounded-[20px] border-2 border-velvet-plum"
          imgClassName={cn(
            'motion-safe:group-hover:scale-105 motion-safe:transition-transform duration-slow',
            soldOut && 'opacity-55'
          )}
        />

        {badge && <ProductBadge text={badge.text} variant={badge.variant} className="absolute top-2.5 left-2.5" />}

        {FEATURES.wishlist && <div className="absolute top-2 right-2">{wishBtn}</div>}

        {!soldOut && product.lowStock && (
          <div className="absolute bottom-2 inset-x-2">
            <div className="bg-velvet-golden border-2 border-velvet-plum rounded-full px-2.5 py-0.5 text-center">
              <span className="text-xs font-extrabold text-velvet-plum uppercase tracking-wider">
                Only {product.inventory} left
              </span>
            </div>
          </div>
        )}
      </div>

      <div className="flex flex-col flex-1 items-center text-center pt-3 space-y-2">
        <RatingStars rating={product.rating} count={product.reviewCount} />

        <h3 className="font-display font-semibold text-base md:text-[19px] leading-snug text-velvet-plum group-hover:text-velvet-purple transition-colors line-clamp-2">
          {product.title}
        </h3>

        <SwatchDots swatches={product.swatches} />

        <PriceBlock
          price={product.price}
          originalPrice={product.originalPrice}
          priceFrom={product.priceFrom}
          discountPercent={product.discountPercent}
          align="center"
          className="mt-auto pt-1"
        />

        <div className="w-full pt-1">{renderAction(true)}</div>
      </div>
    </Link>
  );
}
