// src/components/store/catalog/ShopPage.jsx – Shop All (GET /api/products)
import React from 'react';
import { Link } from 'react-router-dom';

import usePageTitle from '@/hooks/usePageTitle';
import useFetch from '@/hooks/useFetch';
import { getMenu } from '@/services/catalogApi';
import useUrlFilters from './useUrlFilters';
import CatalogListing from './CatalogListing';
import TrustStrip4 from './TrustStrip4';
import Container from '../sections/Container';
import NewsletterStrip from '../ui/NewsletterStrip';

export default function ShopPage() {
  usePageTitle('Shop All');
  const { filters, setFilters } = useUrlFilters();
  const menu = useFetch(() => getMenu(), 'menu');
  const pets = menu.data?.petTypes || [];

  const noneActive = !filters.pet.length && !filters.badge.length && !filters.group;
  const chips = [
    { label: 'All', active: noneActive, onClick: () => setFilters({ pet: [], badge: [], group: '' }) },
    ...pets.map((p) => ({
      label: p.name,
      active: filters.pet.includes(p.slug),
      onClick: () => setFilters({ pet: filters.pet.includes(p.slug) ? [] : [p.slug] }),
    })),
    { label: 'New Arrivals', active: filters.badge.includes('new'), onClick: () => setFilters({ badge: filters.badge.includes('new') ? [] : ['new'] }) },
    { label: 'Bestsellers', active: filters.badge.includes('bestseller'), onClick: () => setFilters({ badge: filters.badge.includes('bestseller') ? [] : ['bestseller'] }) },
    { label: 'Sale', sale: true, active: filters.badge.includes('sale'), onClick: () => setFilters({ badge: filters.badge.includes('sale') ? [] : ['sale'] }) },
  ];

  return (
    <div className="space-y-10 py-6 font-body text-velvet-ink">
      <Container>
        <nav className="text-xs text-velvet-muted mb-4 flex items-center gap-2" aria-label="Breadcrumb">
          <Link to="/" className="hover:text-velvet-purple">Home</Link>
          <span>/</span>
          <span className="text-velvet-ink font-semibold">Shop All</span>
        </nav>

        <div className="bg-gradient-to-br from-velvet-lavender/60 via-white to-velvet-cream/60 border border-velvet-line rounded-3xl p-6 sm:p-12 text-center space-y-4 shadow-card">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white text-[10px] uppercase tracking-widest font-bold text-velvet-golden-dark border border-velvet-line shadow-xs">
            The Velvet Tails Collection
          </div>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-display text-velvet-ink">
            Shop All <span className="font-accent italic text-velvet-purple">Curations</span>
          </h1>
          <p className="text-xs sm:text-sm text-velvet-muted max-w-2xl mx-auto leading-relaxed">
            Thoughtfully selected essentials, bespoke accessories, and everyday indulgences crafted for the comfort of modern dogs and cats.
          </p>
          <div className="flex flex-wrap justify-center gap-2 pt-3 max-w-5xl mx-auto">
            {chips.map((c) => (
              <button
                key={c.label}
                type="button"
                onClick={c.onClick}
                aria-pressed={c.active}
                className={`inline-flex items-center px-4 py-1.5 rounded-full text-xs font-semibold uppercase tracking-wide transition-all ${
                  c.sale
                    ? c.active
                      ? 'bg-amber-500 text-white'
                      : 'bg-amber-100 text-amber-900 border border-amber-300 hover:bg-amber-200'
                    : c.active
                      ? 'bg-velvet-purple text-white'
                      : 'bg-white text-velvet-ink border border-velvet-line hover:bg-velvet-lavender'
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>
        </div>
      </Container>

      <Container>
        <CatalogListing noun="handcrafted pieces" />
      </Container>

      <Container className="pt-4">
        <TrustStrip4 />
      </Container>

      <NewsletterStrip />
    </div>
  );
}
