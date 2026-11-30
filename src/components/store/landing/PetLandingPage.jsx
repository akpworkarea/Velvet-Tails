// Storefront Dogs/Cats landing page composer in Tag Shop style; props: none.
import React from 'react';
import { useParams } from 'react-router-dom';
import useFetch from '@/hooks/useFetch';
import { getPet, getProducts, getHome } from '@/services/catalogApi';
import { readFreeShipping } from '@/utils/guestStore';
import usePageTitle from '@/hooks/usePageTitle';
import { petLandingContent } from '@/content/petLandingContent';

import Container from '../sections/Container';
import CategoryArchGrid from '../sections/CategoryArchGrid';
import ProductShelf from '../sections/ProductShelf';
import TestimonialGrid from '../sections/TestimonialGrid';
import CatalogListing from '../catalog/CatalogListing';
import NewsletterStrip from '../ui/NewsletterStrip';
import SectionHeading from '../ui/SectionHeading';
import StatusScreen from '../ui/StatusScreen';
import Reveal from '../ui/Reveal';

import PetHero from './PetHero';
import PetTrust from './PetTrust';
import PetCollections from './PetCollections';
import PetLifestyleBanner from './PetLifestyleBanner';
import PetCtaBand from './PetCtaBand';

// API slug -> key used by the editorial copy in content/petLandingContent.js
const CONTENT_KEY = { cats: 'cat', dogs: 'dog' };

export default function PetLandingPage() {
  const { petSlug } = useParams();
  const key = CONTENT_KEY[petSlug];
  const content = petLandingContent[key] || petLandingContent.dog;
  const hasEditorial = !!key;
  const species = key === 'cat' ? 'cat' : 'dog';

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

  const heroFeaturedProduct =
    shelves.data?.featured || shelves.data?.best?.[0] || shelves.data?.fresh?.[0] || null;
  const bestsellers = shelves.data?.best || [];
  const secondaryRowProducts = shelves.data?.fresh || [];
  const threshold = readFreeShipping();

  // Category sticker tiles come straight from the API's categories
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
    <div className="space-y-14 md:space-y-[72px] lg:space-y-[88px] py-4 md:py-6 font-body text-velvet-ink text-base md:text-[17px] leading-[1.6] overflow-x-clip">
      <PetHero
        petSlug={petSlug}
        petName={petName}
        pet={pet}
        content={content}
        hasEditorial={hasEditorial}
        featured={heroFeaturedProduct}
      />

      <PetTrust threshold={threshold} />

      <Reveal>
        <CategoryArchGrid
          eyebrow={`CURATED FOR ${petName.toUpperCase()}`}
          title={`Shop ${petName} by`}
          accent="Category"
          gridClass="grid-cols-2 min-[480px]:grid-cols-4"
          items={categoryTiles}
        />
      </Reveal>

      {hasEditorial && (
        <Reveal>
          <PetCollections petName={petName} cards={content.editorialCards} />
        </Reveal>
      )}

      <Reveal>
        <ProductShelf
          eyebrow="HANDCRAFTED FAVORITES"
          title={petName.replace(/s$/, '')}
          accent="Bestsellers"
          viewAll={{ to: `/shop?pet=${petSlug}&badge=bestseller`, label: 'View All' }}
          products={bestsellers}
          loading={shelves.loading && !shelves.data}
        />
      </Reveal>

      {hasEditorial && (
        <Reveal>
          <PetLifestyleBanner species={species} petName={petName} pet={pet} />
        </Reveal>
      )}

      <Reveal>
        <ProductShelf
          eyebrow="JUST LANDED"
          title={`Fresh ${petName.replace(/s$/, '')} Arrivals`}
          accent="Curations"
          viewAll={{ to: `/shop?pet=${petSlug}&sort=newest`, label: 'View All' }}
          products={secondaryRowProducts}
          loading={shelves.loading && !shelves.data}
        />
      </Reveal>

      {testimonials.length > 0 && (
        <Reveal>
          <TestimonialGrid
            eyebrow="VOICES OF LOVE"
            title={`Loved by ${petName.replace(/s$/, '')}`}
            accent="Parents"
            items={testimonials}
          />
        </Reveal>
      )}

      {hasEditorial && (
        <Reveal>
          <PetCtaBand species={species} petName={petName} pet={pet} />
        </Reveal>
      )}

      <Container>
        <div className="border-t-2 border-dashed border-velvet-plum/30 pt-8 md:pt-10">
          <SectionHeading
            eyebrow="THE COMPLETE CATALOG"
            title={`All ${petName.replace(/s$/, '')}`}
            accent="Products"
            align="left"
            className="!mb-2"
          />
          <p className="text-sm text-velvet-muted mb-6">
            Browse our complete collection for {petName.toLowerCase()}.
          </p>
        </div>
        <CatalogListing key={petSlug} locked={{ pet: petSlug }} />
      </Container>

      <Reveal>
        <NewsletterStrip />
      </Reveal>
    </div>
  );
}
