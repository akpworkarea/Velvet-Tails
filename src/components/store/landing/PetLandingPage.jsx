import React, {} from 'react';
import { Link } from 'react-router-dom';
import { 
  ArrowRight, 
  Sparkles, 
  CheckCircle2, 
  ShieldCheck, 
  Truck, 
  RefreshCw, 
  Star,
  Award 
} from 'lucide-react';

import { useParams } from 'react-router-dom';
import useFetch from '@/hooks/useFetch';
import { getPet, getProducts, getHome } from '@/services/catalogApi';
import { RETURN_DAYS } from '@/config/storeRules';
import { readFreeShipping } from '@/utils/guestStore';
import { formatPrice } from '@/utils/formatters';
import usePageTitle from '@/hooks/usePageTitle';
import { petLandingContent } from '@/content/petLandingContent';

import ProductCard from '../catalog/ProductCard';
import SectionHeading from '../ui/SectionHeading';
import StatusScreen from '../ui/StatusScreen';
import CatalogListing from '../catalog/CatalogListing';
import NewsletterStrip from '../ui/NewsletterStrip';
import CategoryArchGrid from '../sections/CategoryArchGrid';

// API slug -> key used by the editorial copy in content/petLandingContent.js
const CONTENT_KEY = { cats: 'cat', dogs: 'dog' };

export default function PetLandingPage() {
  const { petSlug } = useParams();
  const key = CONTENT_KEY[petSlug];
  const content = petLandingContent[key] || petLandingContent.dog;
  const hasEditorial = !!key;
  const species = key === 'cat' ? 'cat' : 'dog'; // only used by the cat/dog editorial copy below

  const home = useFetch(() => getHome(), 'home');
  const testimonials = home.data?.testimonials || [];
  const petRes = useFetch(() => getPet(petSlug), `pet:${petSlug}`, { keepPrevious: false });
  const shelves = useFetch(
    async () => {
      const [best, fresh, featured] = await Promise.all([
        getProducts({ pet: petSlug, badge: 'bestseller', limit: 4 }),
        getProducts({ pet: petSlug, sort: 'newest', limit: 4 }),
        getProducts({ pet: petSlug, featured: true, availability: 'in_stock', limit: 1 }),
      ]);
      return { best: best.items, fresh: fresh.items, featured: featured.items[0] || null };
    },
    `shelves:${petSlug}`,
    { keepPrevious: false }
  );

  const pet = petRes.data?.pet;
  const petName = pet?.name || (key === 'cat' ? 'Cats' : 'Dogs');
  usePageTitle(petName);

  const heroFeaturedProduct = shelves.data?.featured || shelves.data?.best?.[0] || shelves.data?.fresh?.[0] || null;
  const bestsellers = shelves.data?.best || [];
  const secondaryRowProducts = shelves.data?.fresh || [];
  const threshold = readFreeShipping();

  // Arched tiles come straight from the API's categories (with real photos when the admin uploaded them)
  const categoryTiles = (petRes.data?.categories || []).map((c) => ({
    label: c.name,
    img: c.image?.url,
    to: `/${petSlug}/${c.slug}`,
    count: c.productCount,
  }));

  if (petRes.error && !petRes.data) {
    return (
      <StatusScreen
        tone="error"
        title="We couldn’t find that page"
        message={petRes.error}
        actions={[{ label: 'Browse all products', to: '/shop' }]}
      />
    );
  }

  return (
    <div className="space-y-16 md:space-y-24 py-6 font-body text-velvet-ink overflow-x-hidden">
      
      {/* 1. HERO SECTION matching Figma 4 & 5 */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-br from-velvet-lavender via-white to-velvet-cream rounded-3xl p-8 sm:p-14 lg:p-16 border border-velvet-line shadow-card overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            
            <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white border border-velvet-line text-[11px] font-bold uppercase tracking-widest text-velvet-golden-dark shadow-xs">
                <Sparkles className="w-3.5 h-3.5 text-velvet-golden" />
                <span>{hasEditorial ? content.hero.eyebrow : 'THE VELVET TAILS ATELIER'}</span>
              </div>

              <h1 className="text-3xl sm:text-5xl lg:text-6xl font-display text-velvet-ink leading-[1.15] font-bold">
                {hasEditorial ? content.hero.title : 'Shop For'}{' '}
                <span className="font-accent italic text-velvet-purple">
                  {hasEditorial ? content.hero.accent : `${petName}.`}
                </span>
              </h1>

              <p className="text-velvet-muted text-xs sm:text-base leading-relaxed max-w-xl mx-auto lg:mx-0">
                {hasEditorial ? content.hero.subtitle : pet?.description}
              </p>

              {/* Chips */}
              <div className="flex flex-wrap gap-2 justify-center lg:justify-start pt-1">
                {(hasEditorial ? content.hero.chips : []).map((chip) => (
                  <span
                    key={chip}
                    className="px-3 py-1 rounded-full bg-white/90 border border-velvet-line text-[11px] font-semibold text-velvet-ink shadow-xs"
                  >
                    {chip}
                  </span>
                ))}
              </div>

              {/* Buttons */}
              <div className="flex flex-wrap gap-4 justify-center lg:justify-start pt-2">
                <a
                  href="#catalog"
                  className="bg-velvet-purple hover:bg-velvet-purple-dark text-white font-semibold px-8 py-3.5 rounded-xl text-xs tracking-wider uppercase transition shadow-md hover:shadow-pop"
                >
                  Shop Now
                </a>
                <Link
                  to={`/shop?pet=${petSlug}`}
                  className="border border-velvet-purple text-velvet-purple hover:bg-velvet-lavender font-semibold px-8 py-3.5 rounded-xl text-xs tracking-wider uppercase transition"
                >
                  Explore All
                </Link>
              </div>
            </div>

            {/* Right Featured Image / Product Card */}
            <div className="lg:col-span-5 flex justify-center relative">
              <div className="relative w-72 h-88 sm:w-88 sm:h-[430px] rounded-t-full rounded-b-3xl bg-velvet-lavender-deep/40 border border-velvet-line overflow-hidden shadow-pop p-4 flex items-center justify-center">
                <img
                  src={pet?.image?.url || (key === 'cat'
                      ? 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=800&auto=format&fit=crop&q=80'
                      : 'https://images.unsplash.com/photo-1583511655857-d19b40a7a54e?w=800&auto=format&fit=crop&q=80')}
                  alt={petName}
                  className="w-full h-full object-cover rounded-t-full rounded-b-2xl transition-transform duration-500 hover:scale-105"
                />
              </div>

              {heroFeaturedProduct && (
                <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 sm:-bottom-4 sm:left-4 sm:translate-x-0 bg-white/95 backdrop-blur-md rounded-2xl p-4 border border-velvet-line shadow-pop w-64 sm:w-72 flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-velvet-lavender overflow-hidden shrink-0">
                    <img
                      src={heroFeaturedProduct.images?.[0]?.url || heroFeaturedProduct.images?.[0] || '/logo/215344079_padded_logo.png'}
                      alt=""
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <span className="text-[9px] font-bold uppercase tracking-wider text-velvet-golden-dark block">
                      FEATURED CURATION
                    </span>
                    <Link
                      to={`/products/${heroFeaturedProduct.slug || heroFeaturedProduct._id}`}
                      className="font-display font-semibold text-xs text-velvet-ink hover:text-velvet-purple truncate block"
                    >
                      {heroFeaturedProduct.title}
                    </Link>
                  </div>
                </div>
              )}
            </div>

          </div>
        </div>
      </section>

      {/* 2. TRUST STRIP (4 Cards matching Figma) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 py-6 px-6 bg-white rounded-3xl border border-velvet-line shadow-card">
          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-full bg-velvet-lavender text-velvet-purple flex items-center justify-center shrink-0">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-velvet-ink">Premium Quality</h4>
              <p className="text-[11px] text-velvet-muted">Artisanal non-toxic craft</p>
            </div>
          </div>

          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-full bg-velvet-lavender text-velvet-purple flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-velvet-ink">Pet-Friendly Safe</h4>
              <p className="text-[11px] text-velvet-muted">100% vet-vetted materials</p>
            </div>
          </div>

          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-full bg-velvet-lavender text-velvet-purple flex items-center justify-center shrink-0">
              <Truck className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-velvet-ink">Express Delivery</h4>
              <p className="text-[11px] text-velvet-muted">{threshold ? `Free above ${formatPrice(threshold).replace('.00', '')}` : 'Free on qualifying orders'}</p>
            </div>
          </div>

          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-full bg-velvet-lavender text-velvet-purple flex items-center justify-center shrink-0">
              <RefreshCw className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-velvet-ink">{RETURN_DAYS}-Day Returns</h4>
              <p className="text-[11px] text-velvet-muted">Happiness guaranteed</p>
            </div>
          </div>
        </div>
      </section>

      {/* 3. ARCHED CATEGORY TILES (shared section, matches Figma) */}
      <CategoryArchGrid
        eyebrow={`CURATED FOR ${petName.toUpperCase()}`}
        title={`Shop ${petName} by`}
        accent="Category"
        gridClass="grid-cols-2 min-[480px]:grid-cols-4"
        items={categoryTiles}
      />

      {/* 4. 3 EDITORIAL CURATION CARDS */}
      {hasEditorial && (
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="TAILORED COLLECTIONS"
          title={`Explore Our ${petName.replace(/s$/, '')}`}
          accent="Collections"
        />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4">
          {content.editorialCards.map((card) => (
            <div
              key={card.title}
              className="bg-white rounded-3xl border border-velvet-line shadow-card overflow-hidden flex flex-col justify-between group"
            >
              <div className="aspect-4/3 w-full bg-velvet-lavender overflow-hidden">
                <img
                  src={card.image}
                  alt={card.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
              </div>
              <div className="p-6 space-y-3 flex-1 flex flex-col justify-between">
                <div>
                  <h4 className="font-display font-semibold text-lg text-velvet-ink">
                    {card.title}
                  </h4>
                  <p className="text-xs text-velvet-muted leading-relaxed mt-1">
                    {card.desc}
                  </p>
                </div>
                <Link
                  to={card.to.replace(/pet=(dog|cat)\b/, (_, k) => `pet=${k}s`).replace(/&dept=[^&]*/, '')}
                  className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-velvet-purple hover:underline pt-3"
                >
                  <span>Explore Pieces</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>
      )}

      {/* 5. BESTSELLERS ROW */}
      {bestsellers.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between mb-8">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-widest text-velvet-golden-dark block mb-1">
                HANDCRAFTED FAVORITES
              </span>
              <h2 className="text-2xl sm:text-3xl font-display text-velvet-ink font-bold">
                {petName.replace(/s$/, '')} <span className="font-accent italic text-velvet-purple">Bestsellers</span>
              </h2>
            </div>
            <Link
              to={`/shop?pet=${petSlug}&badge=bestseller`}
              className="text-xs font-semibold uppercase tracking-wider text-velvet-purple hover:underline flex items-center gap-1"
            >
              <span>View All</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
            {bestsellers.map((p) => (
              <ProductCard key={p._id} product={p} />
            ))}
          </div>
        </section>
      )}

      {/* 6. MIDDLE EDITORIAL LIFESTYLE BANNER matching Figma 4 & 5 */}
      {hasEditorial && (
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-r from-velvet-cream via-white to-velvet-lavender/50 rounded-3xl border border-velvet-line p-8 sm:p-12 shadow-card grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-6 space-y-4">
            <span className="text-[10px] font-bold uppercase tracking-widest text-velvet-golden-dark">
              {species === 'dog' ? 'OUTDOOR CANINE ADVENTURES' : 'THE PURR-FECT FIT'}
            </span>
            <h3 className="text-2xl sm:text-4xl font-display text-velvet-ink font-bold leading-tight">
              {species === 'dog' ? (
                <>Engineered for Joyful Walks &amp; <span className="font-accent italic text-velvet-purple">Deep Naps</span></>
              ) : (
                <>Whisker-Friendly Comfort &amp; <span className="font-accent italic text-velvet-purple">Royal Ease</span></>
              )}
            </h3>
            <p className="text-xs sm:text-sm text-velvet-muted leading-relaxed">
              {species === 'dog'
                ? 'Crafted with shock-absorbing non-chafing Italian velvet and anti-rust solid brass hardware that withstands the most enthusiastic trail zoomies.'
                : 'Zero-pressure breakaway clasps and wide shallow dining dishes designed specifically to protect sensitive feline sensory organs.'}
            </p>
            <div className="pt-2">
              <a
                href="#catalog"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-velvet-purple text-white text-xs font-bold uppercase tracking-wider hover:bg-velvet-purple-dark transition-all shadow-md"
              >
                <span>Shop The Collection</span>
                <ArrowRight className="w-4 h-4" />
              </a>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="aspect-16/10 rounded-2xl overflow-hidden shadow-pop border border-velvet-line">
              <img
                src={
                  pet?.image?.url ||
                  (species === 'dog'
                    ? 'https://images.unsplash.com/photo-1548199973-03cce0bbc87b?w=800&auto=format&fit=crop&q=80'
                    : 'https://images.unsplash.com/photo-1574158622682-e40e69881006?w=800&auto=format&fit=crop&q=80')
                }
                alt={petName}
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>
      )}

      {/* 7. SECONDARY PRODUCT ROW (e.g. Dining / Bowls) */}
      {secondaryRowProducts.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between mb-8">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-widest text-velvet-golden-dark block mb-1">
                JUST LANDED
              </span>
              <h2 className="text-2xl sm:text-3xl font-display text-velvet-ink font-bold">
                Fresh {petName.replace(/s$/, '')} Arrivals{' '}
                <span className="font-accent italic text-velvet-purple">Curations</span>
              </h2>
            </div>
            <Link
              to={`/shop?pet=${petSlug}&sort=newest`}
              className="text-xs font-semibold uppercase tracking-wider text-velvet-purple hover:underline flex items-center gap-1"
            >
              <span>View All</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
            {secondaryRowProducts.map((p) => (
              <ProductCard key={p._id} product={p} />
            ))}
          </div>
        </section>
      )}

      {/* 8. TESTIMONIALS – real reviews from GET /api/content/home */}
      {testimonials.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeading eyebrow="VOICES OF LOVE" title={`Loved by ${petName.replace(/s$/, '')}`} accent="Parents" />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4">
            {testimonials.map((t) => (
              <div key={`${t.name}-${t.body.slice(0, 12)}`} className="bg-white rounded-3xl p-6 sm:p-7 border border-velvet-line shadow-card space-y-4 flex flex-col justify-between">
                <div className="space-y-3">
                  <div className="flex items-center text-velvet-golden gap-0.5" aria-label={`${t.rating} out of 5`}>
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className={`w-3.5 h-3.5 ${i < t.rating ? 'fill-current' : 'opacity-25 fill-current'}`} />
                    ))}
                  </div>
                  <p className="text-xs sm:text-sm text-velvet-muted italic leading-relaxed">“{t.body}”</p>
                </div>
                <div className="flex items-center gap-3 pt-4 border-t border-velvet-line">
                  <div className="w-9 h-9 rounded-full bg-velvet-lavender text-velvet-purple flex items-center justify-center font-bold text-xs shrink-0">{t.initials}</div>
                  <div className="min-w-0">
                    <h5 className="font-display font-semibold text-xs text-velvet-ink">{t.name}</h5>
                    <p className="text-[10px] text-velvet-muted truncate">{[t.petName, t.petBreed].filter(Boolean).join(' · ')}</p>
                  </div>
                  {t.verified && (
                    <span className="ml-auto text-[9px] uppercase font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">Verified</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 9. DARK PLUM CTA BAND with Image on Right (matching Figma 4 & 5) */}
      {hasEditorial && (
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-velvet-plum text-white rounded-3xl p-8 sm:p-12 shadow-pop overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-8 space-y-4 text-center lg:text-left">
              <span className="text-[10px] font-bold uppercase tracking-widest text-velvet-golden block">
                ROYAL COMFORT
              </span>
              <h2 className="text-2xl sm:text-4xl font-display font-bold leading-tight">
                {species === 'dog' ? 'More Adventures. More Comfort. More Tail Wags.' : 'Quiet Comfort. Pure Love. Everything your Cat Adores.'}
              </h2>
              <p className="text-xs sm:text-sm text-white/80 max-w-lg leading-relaxed">
                {species === 'dog'
                  ? 'Join over 50,000+ happy Indian dog parents who switched to certified non-toxic tactile gear.'
                  : 'Hand-tailored textures crafted with love, warmth, and vet-certified feline safety.'}
              </p>
              <div className="pt-2">
                <a
                  href="#catalog"
                  className="inline-block px-8 py-3.5 rounded-xl bg-velvet-golden hover:bg-velvet-golden-dark text-velvet-plum text-xs font-bold uppercase tracking-wider transition-all shadow-md"
                >
                  Shop For Your {species === 'dog' ? 'Dog' : 'Cat'}
                </a>
              </div>
            </div>

            <div className="lg:col-span-4 flex justify-center lg:justify-end">
              <div className="w-56 h-44 rounded-2xl overflow-hidden border-2 border-velvet-golden/30 shadow-pop">
                <img
                  src={
                    species === 'dog'
                      ? 'https://images.unsplash.com/photo-1583511655826-05700d52f4d9?w=500&auto=format&fit=crop&q=80'
                      : 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=500&auto=format&fit=crop&q=80'
                  }
                  alt="Pet companion"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>
      )}

      {/* 10. FULL CATALOG (locked to this animal, server-driven) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        <div className="border-t border-velvet-line pt-8 mb-4">
          <h2 className="text-2xl sm:text-3xl font-display text-velvet-ink font-bold">
            All {petName.replace(/s$/, '')} <span className="font-accent italic text-velvet-purple">Products</span>
          </h2>
          <p className="text-xs text-velvet-muted mt-1">Browse our complete collection for {petName.toLowerCase()}.</p>
        </div>
        <CatalogListing key={petSlug} locked={{ pet: petSlug }} />
      </section>

      {/* 11. NEWSLETTER STRIP */}
      <NewsletterStrip />

    </div>
  );
}
