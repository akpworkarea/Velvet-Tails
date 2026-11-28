// src/components/store/pdp/ProductDetailsPage.jsx – /products/:slug  (guide §5 phase 5, §10.6)
import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Heart, ShoppingBag, Check, ShieldCheck, RefreshCw, Award } from 'lucide-react';

import useFetch from '@/hooks/useFetch';
import usePageTitle from '@/hooks/usePageTitle';
import { getProduct, getRelated } from '@/services/catalogApi';
import { addToCart } from '@/features/cartSlice.js';
import { toggleWishlist, selectIsWished } from '@/features/wishlistSlice';
import { formatPrice } from '@/utils/formatters';
import { RETURN_DAYS } from '@/config/storeRules';
import { toast } from '@/utils/toast';

import Gallery from './Gallery';
import VariantPicker from './VariantPicker';
import { findVariant } from '@/utils/variants';
import EngravingInput from './EngravingInput';
import { engravingError } from '@/utils/engraving';
import ShippingBox from './ShippingBox';
import NotifyMe from './NotifyMe';
import ReviewsSection, { Stars } from './ReviewsSection';
import Stepper from '../ui/Stepper';
import Accordion from '../ui/Accordion';
import Breadcrumbs from '../ui/Breadcrumbs';
import Skeleton from '../ui/Skeleton';
import StatusScreen from '../ui/StatusScreen';
import ProductCard from '../catalog/ProductCard';
import NewsletterStrip from '../ui/NewsletterStrip';

const MAX_SIMPLE_QTY = 10;

export default function ProductDetailsPage() {
  const { id: slug } = useParams();
  const { data, error, reload } = useFetch((signal) => getProduct(slug, signal), slug, { keepPrevious: false });
  const related = useFetch(() => getRelated(slug, 8), `rel:${slug}`, { keepPrevious: false });
  const product = data?.product;
  usePageTitle(product?.title);

  if (error && !product) {
    return (
      <StatusScreen tone="error" title="Product not found" message={error} actions={[{ label: 'Browse all products', to: '/shop' }, { label: 'Back home', to: '/', variant: 'secondary' }]} />
    );
  }
  if (!product) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 grid lg:grid-cols-2 gap-10" aria-busy="true">
        <Skeleton className="aspect-square" rounded="rounded-3xl" />
        <div className="space-y-4"><Skeleton className="h-8 w-3/4" /><Skeleton className="h-6 w-1/3" /><Skeleton className="h-24" /><Skeleton className="h-12" /></div>
      </div>
    );
  }
  // keyed by product id: all state below is initialised from the product, never "reset" in an effect
  return <ProductView key={product._id} data={data} slug={slug} related={related.data?.items || []} reload={reload} />;
}

function ProductView({ data, slug, related, reload }) {
  const dispatch = useDispatch();
  const product = data.product;
  const wished = useSelector((s) => selectIsWished(s, product._id));
  const startVariant = product.variants?.find((v) => v.id === product.defaultVariantId) || product.variants?.[0] || null;
  const startImg = startVariant?.imagePublicId ? Math.max(0, product.images.findIndex((im) => im.publicId === startVariant.imagePublicId)) : 0;

  const [color, setColor] = useState(startVariant?.color?.name || null);
  const [size, setSize] = useState(startVariant?.size?.label || null);
  const [qty, setQty] = useState(1);
  const [lines, setLines] = useState(() => (product.personalization?.enabled ? Array.from({ length: product.personalization.maxLines || 1 }, () => '') : []));
  const [imgIdx, setImgIdx] = useState(startImg);
  const [busy, setBusy] = useState(false);
  const [added, setAdded] = useState(false);
  const [formError, setFormError] = useState('');

  const hasColors = !!product.options?.colors?.length;
  const hasSizes = !!product.options?.sizes?.length;
  const variant = product.hasVariants ? findVariant(product.variants, hasColors ? color : null, hasSizes ? size : null) : null;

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
      const first = product.variants.find((v) => v.color?.name === c && v.inStock) || product.variants.find((v) => v.color?.name === c);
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
  const maxQty = needsVariant ? Math.max(1, variant?.available ?? 1) : Math.min(product.inventory || 1, MAX_SIMPLE_QTY);
  const unit = needsVariant ? variant?.price ?? product.price : product.price;
  const original = needsVariant ? variant?.originalPrice : product.originalPrice;
  const hasDiscount = original > unit;
  const fee = hasEngraving ? pers?.fee || 0 : 0;
  const lowStock = needsVariant ? variant?.lowStock : product.lowStock;
  const stockMsg = needsVariant ? variant?.stockMessage : product.availability?.message;

  const onAdd = async () => {
    setFormError('');
    if (needsVariant && !variant) return setFormError('Please choose an available option.');
    const pe = engravingError(pers, lines);
    if (pe) return setFormError(pe);
    setBusy(true);
    const res = await dispatch(addToCart({ product, variant, quantity: qty, personalization: hasEngraving ? { lines: filledLines } : null }));
    setBusy(false);
    if (addToCart.fulfilled.match(res)) {
      setAdded(true);
      toast.success(`${product.title} added to your cart`);
      setTimeout(() => setAdded(false), 2500);
    } else {
      setFormError(res.payload || 'Could not add to cart.');
    }
  };

  const crumbs = [{ label: 'Home', to: '/' }, ...(data.breadcrumb || []).map((b) => ({ label: b.label, to: b.type === 'pet' ? `/${b.pet}` : `/${b.pet}/${b.category}` })), { label: product.title }];
  const badge = !inStock ? 'Sold out' : product.isBestseller ? 'Bestseller' : product.isNewArrival ? 'New' : null;

  return (
    <div className="font-body text-velvet-ink">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-16">
        <div>
          <Breadcrumbs items={crumbs} />
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14">
            <div className="lg:col-span-7">
              <Gallery images={product.images} index={imgIdx} onSelect={setImgIdx} alt={product.title} badge={badge}>
                <button
                  type="button"
                  onClick={() => dispatch(toggleWishlist(product._id))}
                  aria-pressed={!!wished}
                  aria-label={wished ? 'Remove from wishlist' : 'Add to wishlist'}
                  className={`absolute top-4 right-4 w-11 h-11 rounded-full flex items-center justify-center shadow-md transition-colors ${wished ? 'bg-velvet-purple text-white' : 'bg-white/95 text-velvet-ink hover:text-velvet-purple'}`}
                >
                  <Heart className={`w-5 h-5 ${wished ? 'fill-current' : ''}`} />
                </button>
              </Gallery>
            </div>

            <div className="lg:col-span-5 space-y-6">
              <div className="space-y-3">
                {product.brandLine && <p className="text-[10px] font-bold uppercase tracking-widest text-velvet-golden-dark">{product.brandLine}</p>}
                <h1 className="font-display font-bold text-3xl sm:text-4xl leading-tight">{product.title}</h1>
                {product.ratingSummary?.count > 0 && (
                  <a href="#reviews" className="inline-flex items-center gap-2 text-xs text-velvet-muted hover:text-velvet-purple">
                    <Stars value={product.ratingSummary.average} /> {product.ratingSummary.average.toFixed(1)} · {product.ratingSummary.count} review{product.ratingSummary.count > 1 ? 's' : ''}
                  </a>
                )}
                <div className="flex items-baseline flex-wrap gap-x-3 gap-y-1">
                  <span className="font-display font-bold text-3xl text-velvet-purple">{formatPrice(unit + fee)}</span>
                  {hasDiscount && (<><span className="text-base text-velvet-muted line-through">{formatPrice(original + fee)}</span><span className="px-2 py-0.5 rounded text-[11px] font-bold text-emerald-700 bg-emerald-100">Save {formatPrice(original - unit)}</span></>)}
                </div>
                {product.shortDescription && <p className="text-sm text-velvet-muted leading-relaxed">{product.shortDescription}</p>}
              </div>

              {needsVariant && <VariantPicker product={product} color={color} size={size} onColor={pickColor} onSize={pickSize} />}
              {needsVariant && !variant && <p className="text-xs text-amber-700">This combination isn’t available. Please choose another option.</p>}

              {inStock && <EngravingInput cfg={pers} lines={lines} onChange={setLines} />}

              {inStock ? (
                <div className="space-y-4">
                  <p className={`text-xs font-semibold ${lowStock ? 'text-red-600' : 'text-emerald-700'}`}>{lowStock && stockSource ? `Only ${stockSource.inventory} left – ` : ''}{stockMsg}</p>
                  <div className="flex items-stretch gap-3">
                    <Stepper value={Math.min(qty, maxQty)} min={1} max={maxQty} onChange={setQty} />
                    <button
                      type="button"
                      onClick={onAdd}
                      disabled={busy || (needsVariant && !variant)}
                      className={`flex-1 inline-flex items-center justify-center gap-2 rounded-lg py-3.5 text-xs font-bold uppercase tracking-wider shadow-md transition-colors disabled:opacity-50 ${added ? 'bg-emerald-600 text-white' : 'bg-velvet-purple hover:bg-velvet-purple-dark text-white'}`}
                    >
                      {added ? <Check className="w-4 h-4" /> : <ShoppingBag className="w-4 h-4" />}
                      {busy ? 'Adding…' : added ? 'Added to cart' : 'Add to cart'}
                    </button>
                  </div>
                  {qty >= maxQty && maxQty > 0 && <p className="text-[11px] text-velvet-muted">Maximum available quantity selected.</p>}
                  {formError && <p role="alert" className="text-xs text-red-600">{formError}</p>}
                  {added && <Link to="/cart" className="inline-block text-xs font-bold text-velvet-purple hover:underline">View cart & checkout →</Link>}
                </div>
              ) : (
                (product.canJoinWaitlist || variant?.canJoinWaitlist || (!needsVariant && !product.inStock)) && (
                  <NotifyMe product={product} variant={variant} onInStock={() => { toast.info('Good news: it is in stock right now.'); reload(); }} />
                )
              )}

              <ShippingBox key={product._id} shipping={product.shipping} />

              {product.highlights?.length > 0 && (
                <ul className="flex flex-wrap gap-2">
                  {product.highlights.map((h) => <li key={h.label} className="px-3 py-1.5 rounded-full bg-velvet-lavender text-[11px] font-semibold text-velvet-purple">{h.label}</li>)}
                </ul>
              )}

              <div className="grid grid-cols-3 gap-2 text-center text-[10px] font-bold uppercase tracking-wider text-velvet-muted">
                <span className="p-3 rounded-xl bg-white border border-velvet-line"><ShieldCheck className="w-5 h-5 mx-auto mb-1 text-velvet-purple" />Pet safe</span>
                <span className="p-3 rounded-xl bg-white border border-velvet-line"><RefreshCw className="w-5 h-5 mx-auto mb-1 text-velvet-purple" />{RETURN_DAYS}-day returns</span>
                <span className="p-3 rounded-xl bg-white border border-velvet-line"><Award className="w-5 h-5 mx-auto mb-1 text-velvet-purple" />Handcrafted</span>
              </div>

              <div>
                <Accordion title="Description" defaultOpen><p className="whitespace-pre-line">{product.description}</p></Accordion>
                {product.sections?.map((s) => <Accordion key={s.key || s.title} title={s.title}><p className="whitespace-pre-line">{s.body}</p></Accordion>)}
                {(product.material || product.dimensions?.weight) && (
                  <Accordion title="Details">
                    <dl className="grid grid-cols-2 gap-y-1.5">
                      {product.material && (<><dt className="text-velvet-ink font-semibold">Material</dt><dd>{product.material}</dd></>)}
                      {product.lifeStage && (<><dt className="text-velvet-ink font-semibold">Life stage</dt><dd className="capitalize">{product.lifeStage}</dd></>)}
                      {product.sku && (<><dt className="text-velvet-ink font-semibold">SKU</dt><dd>{product.sku}</dd></>)}
                      {variant?.sku && (<><dt className="text-velvet-ink font-semibold">SKU</dt><dd>{variant.sku}</dd></>)}
                    </dl>
                  </Accordion>
                )}
              </div>
            </div>
          </div>
        </div>

        {related.length > 0 && (
          <section className="pt-16 border-t border-velvet-line" aria-labelledby="rel-h">
            <p className="text-[10px] font-bold uppercase tracking-widest text-velvet-golden-dark">Harmonious pairings</p>
            <h2 id="rel-h" className="font-display font-bold text-2xl sm:text-3xl mb-8">Complete the <span className="font-accent italic font-medium text-velvet-purple">Look</span></h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">{related.slice(0, 4).map((p) => <ProductCard key={p._id} product={p} />)}</div>
          </section>
        )}

        <ReviewsSection key={slug} slug={slug} summary={product.ratingSummary} />

        {related.length > 4 && (
          <section className="pt-16 border-t border-velvet-line">
            <h2 className="font-display font-bold text-2xl sm:text-3xl mb-8">You may also <span className="font-accent italic font-medium text-velvet-purple">like</span></h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">{related.slice(4, 8).map((p) => <ProductCard key={p._id} product={p} />)}</div>
          </section>
        )}
      </div>
      <NewsletterStrip />
    </div>
  );
}
