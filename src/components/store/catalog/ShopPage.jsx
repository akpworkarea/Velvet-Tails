// Shop All page displaying Tag Shop header, category chips, product listing, trust strip, and newsletter; no props.
import React from 'react';

import usePageTitle from '@/hooks/usePageTitle';
import useFetch from '@/hooks/useFetch';
import { getMenu } from '@/services/catalogApi';
import useUrlFilters from './useUrlFilters';
import CatalogListing from './CatalogListing';
import TrustStrip4 from './TrustStrip4';
import Container from '../sections/Container';
import NewsletterStrip from '../ui/NewsletterStrip';
import Breadcrumb from '../ui/Breadcrumb';
import StickerCard from '../ui/StickerCard';
import Chip from '../ui/Chip';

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
    {
      label: 'New Arrivals',
      active: filters.badge.includes('new'),
      onClick: () => setFilters({ badge: filters.badge.includes('new') ? [] : ['new'] }),
    },
    {
      label: 'Bestsellers',
      active: filters.badge.includes('bestseller'),
      onClick: () => setFilters({ badge: filters.badge.includes('bestseller') ? [] : ['bestseller'] }),
    },
    {
      label: 'Sale',
      sale: true,
      active: filters.badge.includes('sale'),
      onClick: () => setFilters({ badge: filters.badge.includes('sale') ? [] : ['sale'] }),
    },
  ];

  return (
    <div className="space-y-8 md:space-y-10 py-6 font-body text-velvet-ink">
      <Container>
        <Breadcrumb items={[{ label: 'Home', to: '/' }, { label: 'Shop All' }]} />

        <StickerCard
          fill="lavenderDeep"
          shadow="lg"
          className="px-[18px] py-[26px] md:px-7 md:py-8 lg:px-12 lg:py-10 text-center space-y-4 overflow-hidden"
        >
          <div className="inline-flex items-center px-3.5 py-1 rounded-full bg-white border-2 border-velvet-plum text-xs uppercase tracking-[0.14em] font-extrabold text-velvet-gold-ink">
            The Velvet Tails Collection
          </div>

          <h1 className="text-[34px] leading-tight md:text-[46px] lg:text-[60px] font-display font-bold text-velvet-plum">
            Shop All{' '}
            <span className="inline-block bg-velvet-golden border-2 border-velvet-plum rounded-2xl px-3 py-0.5 shadow-sticker-sm -rotate-1">
              Curations
            </span>
          </h1>

          <p className="text-sm md:text-base text-velvet-ink max-w-2xl mx-auto leading-relaxed font-semibold">
            Thoughtfully selected essentials, bespoke accessories, and everyday indulgences crafted
            for the comfort of modern dogs and cats.
          </p>

          <div className="flex items-center gap-2.5 overflow-x-auto no-scrollbar -mx-[18px] px-[18px] pb-1 md:mx-0 md:px-0 md:pb-0 md:flex-wrap md:justify-center max-w-5xl md:mx-auto pt-2">
            {chips.map((c) => (
              <Chip
                key={c.label}
                label={c.label}
                active={c.active}
                sale={c.sale}
                onClick={c.onClick}
              />
            ))}
          </div>
        </StickerCard>
      </Container>

      <Container>
        <CatalogListing noun="handcrafted pieces" />
      </Container>

      <Container className="pt-2">
        <TrustStrip4 />
      </Container>

      <NewsletterStrip />
    </div>
  );
}
