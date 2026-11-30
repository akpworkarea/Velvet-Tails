// Product details page orchestrating gallery, variant selection, engraving, buy box, accordions, reviews, and sticky bar; no props.
import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Heart, ShoppingBag, Check, ShieldCheck, RefreshCw, Award } from 'lucide-react';

import useFetch from '@/hooks/useFetch';
import usePageTitle from '@/hooks/usePageTitle';
import useInView from '@/hooks/useInView';
import { getProduct, getRelated } from '@/services/catalogApi';
import { addToCart } from '@/features/cartSlice.js';
import { toggleWishlist, selectIsWished } from '@/features/wishlistSlice';
import { formatPrice } from '@/utils/formatters';
import { RETURN_DAYS } from '@/config/storeRules';
import { toast } from '@/utils/toast';
import { findVariant } from '@/utils/variants';
import { engravingError } from '@/utils/engraving';
import { cn } from '@/utils/cn';
import { recipes } from '@/theme/recipes';

import Gallery from './Gallery';
import VariantPicker from './VariantPicker';
import EngravingInput from './EngravingInput';
import ShippingBox from './ShippingBox';
import NotifyMe from './NotifyMe';
import ReviewsSection from './ReviewsSection';
import StickyBuyBar from './StickyBuyBar';
import Stepper from '../ui/Stepper';
import Accordion from '../ui/Accordion';
import Breadcrumbs from '../ui/Breadcrumbs';
import Skeleton from '../ui/Skeleton';
import StatusScreen from '../ui/StatusScreen';
import StickerCard from '../ui/StickerCard';
import Button from '../ui/Button';
import RatingStars from '../ui/RatingStars';
import PriceBlock from '../ui/PriceBlock';
import InlineAlert from '../ui/InlineAlert';
import SectionHeading from '../ui/SectionHeading';
import Reveal from '../ui/Reveal';
import ProductCard from '../catalog/ProductCard';
import NewsletterStrip from '../ui/NewsletterStrip';

const MAX_SIMPLE_QTY = 10;

export default function ProductDetailsPage() {
  const { id: slug } = useParams();
  const { data, error, reload } = useFetch((signal) => getProduct(slug, signal), slug, {
    keepPrevious: false,
  });
  const related = useFetch(() => getRelated(slug, 8), `rel:${slug}`, { keepPrevious: false });
  const product = data?.product;
  usePageTitle(product?.title);

  if (error && !product) {
    return (
      <StatusScreen
        tone="error"
        title="Product not found"
        message={error}
        actions={[
          { label: 'Browse all products', to: '/shop' },
          { label: 'Back home', to: '/', variant: 'secondary' },
        ]}
      />
    );
  }

  if (!product) {
    return (
      <div
        className="max-w-container mx-auto px-4 md:px-6 lg:px-8 py-6 sm:py-10 grid grid-cols-1 lg:grid-cols-12 gap-[26px] md:gap-8 lg:gap-14"
        aria-busy="true"
      >
        <div className="lg:col-span-7">
          <StickerCard fill="white" shadow="sm" className="p-2.5 md:p-3.5 rounded-[28px] md:rounded-[36px]">
            <Skeleton className="aspect-square" rounded="rounded-[20px] md:rounded-[26px]" />
          </StickerCard>
        </div>
        <div className="lg:col-span-5 space-y-4">
          <Skeleton className="h-4 w-32 rounded-full" />
          <Skeleton className="h-10 w-4/5" />
          <Skeleton className="h-8 w-40 rounded-full" />
          <Skeleton className="h-24" />
          <Skeleton className="h-14 rounded-full" />
        </div>
      </div>
    );
  }

  // keyed by product id: all state below is initialised from the product, never "reset" in an effect
  return (
    <ProductView
      key={product._id}
      data={data}
      slug={slug}
      related={related.data?.items || []}
      reload={reload}
    />
  );
}

function ProductView({ data, slug, related, reload }) {
  const dispatch = useDispatch();
  const product = data.product;
  const wished = useSelector((s) => selectIsWished(s, product._id));
  const startVariant =
    product.variants?.find((v) => v.id === product.defaultVariantId) ||
    product.variants?.[0] ||
    null;
  const startImg = startVariant?.imagePublicId
    ? Math.max(
        0,
        product.images.findIndex((im) => im.publicId === startVariant.imagePublicId)
      )
    : 0;

  const [color, setColor] = useState(startVariant?.color?.name || null);
  const [size, setSize] = useState(startVariant?.size?.label || null);
  const [qty, setQty] = useState(1);
  const [lines, setLines] = useState(() =>
    product.personalization?.enabled
      ? Array.from({ length: product.personalization.maxLines || 1 }, () => '')
      : []
  );
  const [imgIdx, setImgIdx] = useState(startImg);
  const [busy, setBusy] = useState(false);
  const [added, setAdded] = useState(false);
  const [formError, setFormError] = useState('');
  const [buyRowRef, buyRowInView] = useInView({ threshold: 0, rootMargin: '0px', once: false });

  const hasColors = !!product.options?.colors?.length;
  const hasSizes = !!product.options?.sizes?.length;
  const variant = product.hasVariants
    ? findVariant(product.variants, hasColors ? color : null, hasSizes ? size : null)
    : null;

  // choosing a colour/size also moves the gallery to that variant's photo (in the handler, not an effect)
  const showVariantImage = (v) => {
    if (!v?.imagePublicId) return;
    const i = product.images.findIndex((im) => im.publicId === v.imagePublicId);
    if (i >= 0) setImgIdx(i);
  };
  const pickSize = (sz) => {
    setSize(sz);
    showVariantImage(findVariant(product.variants, hasColors ? color : null, sz));
  };
  // colour change: keep the size if that combo exists, else the first in-stock size of the new colour
  const pickColor = (c) => {
    setColor(c);
    let nextSize = size;
    if (hasSizes && !findVariant(product.variants, c, size)) {
      const first =
        product.variants.find((v) => v.color?.name === c && v.inStock) ||
        product.variants.find((v) => v.color?.name === c);
      nextSize = first?.size?.label || null;
      setSize(nextSize);
    }
    showVariantImage(findVariant(product.variants, c, hasSizes ? nextSize : null));
  };

  const pers = product.personalization;
  const filledLines = lines.map((l) => l.trim()).filter(Boolean);
  const hasEngraving = filledLines.length > 0;

  // stock / price for the current selection
  const needsVariant = product.hasVariants;
  const stockSource = needsVariant ? variant : product;
  const inStock = needsVariant ? !!variant?.inStock : product.inStock;
  const maxQty = needsVariant
    ? Math.max(1, variant?.available ?? 1)
    : Math.min(product.inventory || 1, MAX_SIMPLE_QTY);
  const unit = needsVariant ? variant?.price ?? product.price : product.price;
  const original = needsVariant ? variant?.originalPrice : product.originalPrice;
  const fee = hasEngraving ? pers?.fee || 0 : 0;
  const lowStock = needsVariant ? variant?.lowStock : product.lowStock;
  const stockMsg = needsVariant ? variant?.stockMessage : product.availability?.message;

  const onAdd = async () => {
    setFormError('');
    if (needsVariant && !variant) return setFormError('Please choose an available option.');
    const pe = engravingError(pers, lines);
    if (pe) return setFormError(pe);
    setBusy(true);
    const res = await dispatch(
      addToCart({
        product,
        variant,
        quantity: qty,
        personalization: hasEngraving ? { lines: filledLines } : null,
      })
    );
    setBusy(false);
    if (addToCart.fulfilled.match(res)) {
      setAdded(true);
      toast.success(`${product.title} added to your cart`);
      setTimeout(() => setAdded(false), 2500);
    } else {
      setFormError(res.payload || 'Could not add to cart.');
    }
  };

  const crumbs = [
    { label: 'Home', to: '/' },
    ...(data.breadcrumb || []).map((b) => ({
      label: b.label,
      to: b.type === 'pet' ? `/${b.pet}` : `/${b.pet}/${b.category}`,
    })),
    { label: product.title },
  ];
  const badge = !inStock
    ? 'Sold out'
    : product.isBestseller
      ? 'Bestseller'
      : product.isNewArrival
        ? 'New'
        : null;

  const words = (product.title || '').trim().split(/\s+/).filter(Boolean);
  const lastWord = words.length >= 2 ? words[words.length - 1] : null;
  const leadTitle = words.length >= 2 ? words.slice(0, -1).join(' ') : product.title;
  const variantLabel = [hasColors ? color : null, hasSizes ? size : null]
    .filter(Boolean)
    .join(' · ');

  return (
    <div className="font-body text-velvet-ink pb-24 lg:pb-0">
      <div className="max-w-container mx-auto px-4 md:px-6 lg:px-8 py-6 sm:py-8 space-y-14 md:space-y-[72px] lg:space-y-20">
        <div>
          <Breadcrumbs items={crumbs} />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-[26px] md:gap-8 lg:gap-14 items-start">
            <div className="lg:col-span-7">
              <Gallery
                images={product.images}
                index={imgIdx}
                onSelect={setImgIdx}
                alt={product.title}
                badge={badge}
              >
                <button
                  type="button"
                  onClick={() => dispatch(toggleWishlist(product._id))}
                  aria-pressed={!!wished}
                  aria-label={wished ? 'Remove from wishlist' : 'Add to wishlist'}
                  className={cn(
                    'absolute top-3 right-3 sm:top-4 sm:right-4 w-11 h-11 min-w-[44px] min-h-[44px] rounded-full border-3 border-velvet-plum shadow-sticker-sm flex items-center justify-center transition-colors duration-fast',
                    recipes.focusRing,
                    wished
                      ? 'bg-velvet-purple text-white'
                      : 'bg-white text-velvet-plum hover:bg-velvet-lavender'
                  )}
                >
                  <Heart className={cn('w-5 h-5', wished && 'fill-current')} />
                </button>
              </Gallery>
            </div>

            <div className="lg:col-span-5 space-y-6">
              <div className="space-y-3">
                {product.brandLine && <p className={recipes.eyebrow}>{product.brandLine}</p>}

                <h1 className="font-display font-bold text-[32px] md:text-[40px] lg:text-[46px] leading-[1.12] text-velvet-plum">
                  {leadTitle}
                  {lastWord && (
                    <>
                      {' '}
                      <span className="inline-block bg-velvet-golden border-2 border-velvet-plum rounded-2xl px-2.5 py-0.5 shadow-sticker-sm -rotate-1">
                        {lastWord}
                      </span>
                    </>
                  )}
                </h1>

                {product.ratingSummary?.count > 0 && (
                  <a
                    href="#reviews"
                    className={cn(
                      'inline-flex items-center gap-2 min-h-[44px] -my-2 px-1 -mx-1 rounded-full text-sm font-bold text-velvet-plum hover:text-velvet-purple transition-colors',
                      recipes.focusRing
                    )}
                  >
                    <RatingStars rating={product.ratingSummary.average} showIfNoCount />
                    <span>
                      {product.ratingSummary.average.toFixed(1)} · {product.ratingSummary.count}{' '}
                      review{product.ratingSummary.count > 1 ? 's' : ''}
                    </span>
                  </a>
                )}

                <PriceBlock
                  size="pdp"
                  price={unit + fee}
                  originalPrice={original + fee}
                  saveAmount={original - unit}
                  align="left"
                />

                {product.shortDescription && (
                  <p className="text-sm md:text-base text-velvet-muted leading-relaxed">
                    {product.shortDescription}
                  </p>
                )}
              </div>

              {needsVariant && (
                <VariantPicker
                  product={product}
                  color={color}
                  size={size}
                  onColor={pickColor}
                  onSize={pickSize}
                />
              )}

              {needsVariant && !variant && (
                <InlineAlert tone="warn">
                  This combination isn’t available. Please choose another option.
                </InlineAlert>
              )}

              {inStock && <EngravingInput cfg={pers} lines={lines} onChange={setLines} />}

              {inStock ? (
                <div className="space-y-3.5">
                  <p className="flex items-center gap-2 text-xs sm:text-sm font-bold text-velvet-plum">
                    <span
                      aria-hidden="true"
                      className="w-6 h-6 rounded-full border-2 border-velvet-plum bg-velvet-golden text-velvet-plum inline-flex items-center justify-center text-xs font-extrabold shrink-0"
                    >
                      {lowStock ? '!' : <Check className="w-3.5 h-3.5" strokeWidth={3} />}
                    </span>
                    <span>
                      {lowStock && stockSource ? `Only ${stockSource.inventory} left – ` : ''}
                      {stockMsg}
                    </span>
                  </p>

                  <div ref={buyRowRef} className="flex items-center gap-3">
                    <Stepper
                      value={Math.min(qty, maxQty)}
                      min={1}
                      max={maxQty}
                      onChange={setQty}
                    />
                    <Button
                      type="button"
                      variant={added ? 'gold' : 'primary'}
                      onClick={onAdd}
                      disabled={busy || (needsVariant && !variant)}
                      aria-live="polite"
                      className="flex-1 h-[52px] md:h-[56px] px-5 shadow-sticker disabled:shadow-none"
                    >
                      {added ? (
                        <Check className="w-4 h-4 shrink-0" />
                      ) : (
                        <ShoppingBag className="w-4 h-4 shrink-0" />
                      )}
                      <span>{busy ? 'Adding…' : added ? 'Added to cart' : 'Add to cart'}</span>
                    </Button>
                  </div>

                  {qty >= maxQty && maxQty > 0 && (
                    <p className="text-xs font-semibold text-velvet-muted">
                      Maximum available quantity selected.
                    </p>
                  )}

                  <InlineAlert tone="error">{formError}</InlineAlert>

                  {added && (
                    <Link
                      to="/cart"
                      className={cn(
                        'inline-block text-sm font-extrabold text-velvet-purple underline hover:text-velvet-purple-dark rounded px-1',
                        recipes.focusRing
                      )}
                    >
                      View cart &amp; checkout →
                    </Link>
                  )}
                </div>
              ) : (
                (product.canJoinWaitlist ||
                  variant?.canJoinWaitlist ||
                  (!needsVariant && !product.inStock)) && (
                  <NotifyMe
                    product={product}
                    variant={variant}
                    onInStock={() => {
                      toast.info('Good news: it is in stock right now.');
                      reload();
                    }}
                  />
                )
              )}

              <ShippingBox key={product._id} shipping={product.shipping} />

              {product.highlights?.length > 0 && (
                <ul className="flex flex-wrap gap-2">
                  {product.highlights.map((h) => (
                    <li
                      key={h.label}
                      className="px-3.5 py-1.5 rounded-full bg-velvet-lavender-deep border-2 border-velvet-plum text-xs font-bold text-velvet-plum"
                    >
                      {h.label}
                    </li>
                  ))}
                </ul>
              )}

              <div className="grid grid-cols-3 gap-2.5 text-center text-xs font-extrabold uppercase tracking-wider text-velvet-plum">
                <span className="p-2.5 sm:p-3 rounded-2xl bg-white border-3 border-velvet-plum shadow-sticker-sm flex flex-col items-center gap-1.5">
                  <span className="w-9 h-9 rounded-full border-2 border-velvet-plum bg-velvet-lavender text-velvet-purple flex items-center justify-center">
                    <ShieldCheck className="w-4 h-4" />
                  </span>
                  <span>Pet safe</span>
                </span>
                <span className="p-2.5 sm:p-3 rounded-2xl bg-white border-3 border-velvet-plum shadow-sticker-sm flex flex-col items-center gap-1.5">
                  <span className="w-9 h-9 rounded-full border-2 border-velvet-plum bg-velvet-lavender text-velvet-purple flex items-center justify-center">
                    <RefreshCw className="w-4 h-4" />
                  </span>
                  <span>{RETURN_DAYS}-day returns</span>
                </span>
                <span className="p-2.5 sm:p-3 rounded-2xl bg-white border-3 border-velvet-plum shadow-sticker-sm flex flex-col items-center gap-1.5">
                  <span className="w-9 h-9 rounded-full border-2 border-velvet-plum bg-velvet-lavender text-velvet-purple flex items-center justify-center">
                    <Award className="w-4 h-4" />
                  </span>
                  <span>Handcrafted</span>
                </span>
              </div>

              <StickerCard fill="white" shadow="md" className="px-4 md:px-5">
                <Accordion title="Description" defaultOpen>
                  <p className="whitespace-pre-line">{product.description}</p>
                </Accordion>
                {product.sections?.map((s) => (
                  <Accordion key={s.key || s.title} title={s.title}>
                    <p className="whitespace-pre-line">{s.body}</p>
                  </Accordion>
                ))}
                {(product.material || product.dimensions?.weight) && (
                  <Accordion title="Details">
                    <dl className="grid grid-cols-2 gap-y-2 gap-x-4">
                      {product.material && (
                        <>
                          <dt className="text-velvet-plum font-bold">Material</dt>
                          <dd>{product.material}</dd>
                        </>
                      )}
                      {product.lifeStage && (
                        <>
                          <dt className="text-velvet-plum font-bold">Life stage</dt>
                          <dd className="capitalize">{product.lifeStage}</dd>
                        </>
                      )}
                      {product.sku && (
                        <>
                          <dt className="text-velvet-plum font-bold">SKU</dt>
                          <dd>{product.sku}</dd>
                        </>
                      )}
                      {variant?.sku && (
                        <>
                          <dt className="text-velvet-plum font-bold">SKU</dt>
                          <dd>{variant.sku}</dd>
                        </>
                      )}
                    </dl>
                  </Accordion>
                )}
              </StickerCard>
            </div>
          </div>
        </div>

        {related.length > 0 && (
          <Reveal>
            <section
              className="pt-12 md:pt-14 border-t-2 border-dashed border-velvet-plum/30"
              aria-labelledby="rel-h"
            >
              <div id="rel-h">
                <SectionHeading
                  eyebrow="Harmonious pairings"
                  title="Complete the"
                  accent="Look"
                  align="left"
                />
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-5 lg:gap-[26px]">
                {related.slice(0, 4).map((p) => (
                  <ProductCard key={p._id} product={p} />
                ))}
              </div>
            </section>
          </Reveal>
        )}

        <Reveal>
          <ReviewsSection key={slug} slug={slug} summary={product.ratingSummary} />
        </Reveal>

        {related.length > 4 && (
          <Reveal>
            <section className="pt-12 md:pt-14 border-t-2 border-dashed border-velvet-plum/30">
              <SectionHeading title="You may also" accent="like" align="left" />
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-5 lg:gap-[26px]">
                {related.slice(4, 8).map((p) => (
                  <ProductCard key={p._id} product={p} />
                ))}
              </div>
            </section>
          </Reveal>
        )}
      </div>

      <NewsletterStrip />

      <StickyBuyBar
        title={product.title}
        variantLabel={variantLabel}
        priceText={formatPrice(unit + fee)}
        onAdd={onAdd}
        disabled={busy || (needsVariant && !variant)}
        busy={busy}
        added={added}
        visible={inStock && !buyRowInView}
      />
    </div>
  );
}
