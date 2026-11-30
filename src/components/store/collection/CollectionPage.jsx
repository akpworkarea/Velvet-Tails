// src/components/store/collection/CollectionPage.jsx
// Config-driven (content/collections/*) editorial category page, with LIVE data from the API.
import React, { useEffect, useMemo } from 'react';
import { useLocation } from 'react-router-dom';

import useFetch from '@/hooks/useFetch';
import usePageTitle from '@/hooks/usePageTitle';
import { getProducts, getHome, getCategory } from '@/services/catalogApi';
import { resolveTargets, collectionLink } from '@/utils/collections';

import CollectionHero from '../sections/CollectionHero';
import TrustStrip from '../sections/TrustStrip';
import CategoryArchGrid from '../sections/CategoryArchGrid';
import SplitFeature from '../sections/SplitFeature';
import ProductShelf from '../sections/ProductShelf';
import SpotlightBanner from '../sections/SpotlightBanner';
import EditorialCards from '../sections/EditorialCards';
import FeatureTiles from '../sections/FeatureTiles';
import TestimonialGrid from '../sections/TestimonialGrid';
import NewsletterStrip from '../ui/NewsletterStrip';
import Reveal from '../ui/Reveal';
import CatalogSection from './CatalogSection';

export default function CollectionPage({ config }) {
  const location = useLocation();
  usePageTitle(config.seo?.title);
  const { pet, category } = config.scope;

  // Jump to #catalog after a tile / chip link is followed
  useEffect(() => {
    if (!location.hash) return;
    const el = document.getElementById(location.hash.slice(1));
    if (el) requestAnimationFrame(() => el.scrollIntoView({ behavior: 'smooth', block: 'start' }));
  }, [location.key, location.hash]);

  const shelves = useFetch(
    async () => {
      const [best, fresh, featured] = await Promise.all([
        getProducts({ pet, category, badge: 'bestseller', limit: 4 }),
        getProducts({ pet, category, sort: 'newest', limit: 4 }),
        getProducts({ pet, category, featured: true, availability: 'in_stock', limit: 1 }),
      ]);
      return { bestsellers: best.items, fresh: fresh.items, featured: featured.items[0] || best.items[0] || null };
    },
    `shelves:${pet}/${category}`
  );
  const cat = useFetch(() => getCategory(pet, category), `cat:${pet}/${category}`);
  const home = useFetch(() => getHome(), 'home');

  const loading = shelves.loading && !shelves.data;
  const sh = shelves.data || { bestsellers: [], fresh: [], featured: null };

  // Tiles: real subcategories when the admin created some, else the editorial search tiles
  const tiles = useMemo(() => {
    const kids = cat.data?.children || [];
    if (kids.length) {
      const icons = config.categories.items;
      return kids.map((k, i) => ({
        label: k.name,
        img: k.image?.url,
        icon: icons[i % icons.length]?.icon,
        to: `/${pet}/${k.slug}`,
      }));
    }
    return resolveTargets(config.path, config.categories.items);
  }, [cat.data, config, pet]);

  const chips = useMemo(() => resolveTargets(config.path, config.spotlight.chips), [config]);
  const essentials = useMemo(() => resolveTargets(config.path, config.essentials.items), [config]);

  const testimonials = (home.data?.testimonials || []).map((t) => ({
    name: t.name,
    initials: t.initials,
    text: t.body,
    pet: [t.petName, t.petBreed].filter(Boolean).join(' · '),
  }));

  const { hero, philosophy, spotlight, closing } = config;

  return (
    <div className="space-y-14 md:space-y-[72px] lg:space-y-[88px] pb-6 font-body text-velvet-ink text-base md:text-[17px] leading-[1.6] overflow-x-clip">
      <CollectionHero {...hero} breadcrumbs={config.breadcrumbs} featured={sh.featured} />
      <TrustStrip items={config.trust} />
      <Reveal><CategoryArchGrid {...config.categories} items={tiles} /></Reveal>
      <Reveal><SplitFeature {...philosophy} /></Reveal>
      <Reveal><ProductShelf {...config.bestsellers} products={sh.bestsellers} loading={loading} /></Reveal>
      <Reveal>
        <SpotlightBanner
          {...spotlight}
          chips={chips}
          cta={{ label: spotlight.cta.label, to: collectionLink(config.path, spotlight.cta) }}
        />
      </Reveal>
      <Reveal><EditorialCards {...config.essentials} items={essentials} /></Reveal>
      <Reveal><ProductShelf {...config.fresh} products={sh.fresh} loading={loading} /></Reveal>
      <Reveal><FeatureTiles {...config.why} /></Reveal>
      <Reveal><TestimonialGrid {...config.testimonials} items={testimonials} /></Reveal>
      <Reveal><SpotlightBanner {...closing} flip /></Reveal>
      <CatalogSection {...config.catalog} locked={{ pet, category }} />
      <Reveal><NewsletterStrip /></Reveal>
    </div>
  );
}
