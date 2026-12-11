// Home page composition in Tag Shop layout; props: none.
import React from 'react';
import { RefreshCw } from 'lucide-react';
import useFetch from '@/hooks/useFetch';
import usePageTitle from '@/hooks/usePageTitle';
import { getHome, getMenu } from '@/services/catalogApi';
import { homeContent } from '@/content/homeContent';

import Container from '../sections/Container';
import HeroTag from '../sections/HeroTag';
import OfferStickers from '../sections/OfferStickers';
import CategoryCircles from '../sections/CategoryCircles';
import ProductShelf from '../sections/ProductShelf';
import TicketBanner from '../sections/TicketBanner';
import CollectionTiles from '../sections/CollectionTiles';
import WhyChoose from '../sections/WhyChoose';
import StoryBubble from '../sections/StoryBubble';
import TestimonialBubbles from '../sections/TestimonialBubbles';
import NewsletterStrip from '../ui/NewsletterStrip';
import EmptyState from '../ui/EmptyState';
import Reveal from '../ui/Reveal';

export default function HomePage() {
  usePageTitle('Premium Pet Essentials');
  const home = useFetch(() => getHome(), 'home');
  const menu = useFetch(() => getMenu(), 'menu');
  const d = home.data;
  const hero = d?.hero;
  const h = homeContent.hero;
  const petTypes = menu.data?.petTypes || [];

  const tiles = d?.categoryTiles?.length
    ? d.categoryTiles.map((b) => ({ label: b.title, img: b.image?.url, to: b.ctaUrl || '/shop' }))
    : petTypes.flatMap((p) => p.categories.map((c) => ({ label: `${p.name} · ${c.name}`, img: c.image?.url, to: `/${p.slug}/${c.slug}` }))).slice(0, 6);

  const heroChips = petTypes
    .flatMap((p) => [{ label: p.name, to: `/${p.slug}` }, ...(p.categories || []).slice(0, 2).map((c) => ({ label: c.name, to: `/${p.slug}/${c.slug}` }))])
    .slice(0, 6);

  return (
    <div className="space-y-14 md:space-y-[72px] lg:space-y-[88px] py-4 md:py-6 font-body text-velvet-ink text-base md:text-[17px] leading-[1.6] overflow-x-clip">
      <HeroTag
        eyebrow={hero?.eyebrow || h.eyebrow}
        title={hero ? hero.title : h.title}
        titleAccent={hero ? hero.titleAccent : h.titleAccent}
        subtitle={hero?.subtitle}
        body={hero ? hero.body : h.subtitle}
        primaryCta={{ label: hero?.ctaLabel || h.primaryCta, to: hero?.ctaUrl || '/shop' }}
        secondaryCta={{ label: h.secondaryCta, to: '/shop?badge=bestseller' }}
        image={hero?.image?.url}
        imageAlt={hero?.imageAlt || 'A pet wearing a velvet collar and harness'}
        chips={heroChips}
      />

      <Reveal><OfferStickers items={d?.promoCarousel || []} /></Reveal>
      <Reveal><CategoryCircles eyebrow="CURATED FOR THEM" title="Shop by" accent="Category" items={tiles} /></Reveal>
      <Reveal><ProductShelf eyebrow="LOVED BY PET PARENTS" title="Our" accent="Bestsellers" viewAll={{ to: '/shop?badge=bestseller', label: 'View all' }} products={d?.bestsellers || []} loading={home.loading && !d} /></Reveal>

      {home.error && !d && (
        <Container><EmptyState icon={RefreshCw} title="Unable to load storefront" description={home.error} actionText="Try again" onAction={home.reload} /></Container>
      )}

      <Reveal><TicketBanner banners={d?.homeBanners || []} /></Reveal>
      <Reveal><CollectionTiles eyebrow="CURATED EDITS" title="Shop our" accent="Collections" items={d?.collections || []} /></Reveal>
      <Reveal><WhyChoose eyebrow="THE VELVET STANDARD" title="Why Choose" accent="Velvet Tails" items={homeContent.whyChoose} /></Reveal>
      <Reveal><ProductShelf eyebrow="JUST LANDED" title="New" accent="Arrivals" viewAll={{ to: '/shop?badge=new', label: 'View all new' }} products={d?.newArrivals || []} /></Reveal>
      <Reveal><StoryBubble eyebrow={homeContent.storyTeaser.eyebrow} heading={homeContent.storyTeaser.heading} headingAccent={homeContent.storyTeaser.headingAccent} body={homeContent.storyTeaser.p1} /></Reveal>
      <Reveal><TestimonialBubbles eyebrow="VOICES OF LOVE" title="Loved by" accent="Pet Parents" items={d?.testimonials || []} /></Reveal>
      <Reveal><NewsletterStrip /></Reveal>
    </div>
  );
}
