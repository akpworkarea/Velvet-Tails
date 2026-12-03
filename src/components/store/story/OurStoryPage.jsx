// Our Story page composition in Tag Shop style; props: none.
import React from 'react';
import { Link } from 'react-router-dom';
import { Award, Heart, RefreshCw, ShieldCheck, Sparkles, Truck } from 'lucide-react';
import { SHIPPING, RETURN_DAYS } from '@/config/storeRules';
import usePageTitle from '@/hooks/usePageTitle';

import Container from '../sections/Container';
import TrustStrip from '../sections/TrustStrip';
import CtaBand from '../sections/CtaBand';
import PhotoGrid from '../sections/PhotoGrid';
import StickerCard from '../ui/StickerCard';
import SectionHeading from '../ui/SectionHeading';
import Button from '../ui/Button';
import NewsletterStrip from '../ui/NewsletterStrip';
import Reveal from '../ui/Reveal';
import { recipes } from '@/theme/recipes';

import StoryHero from './StoryHero';
import FounderNote from './FounderNote';
import BeliefTiles from './BeliefTiles';
import ValueRow from './ValueRow';
import GuaranteeBanner from './GuaranteeBanner';

const BELIEFS = [
  { icon: Award, title: 'Unconditional Quality', text: 'Hand-selected organic textiles, non-toxic vegetable dyes, and double-stitched reinforced durability tested by active furry companions.' },
  { icon: Sparkles, title: 'Modern Aesthetic', text: 'Elegant minimalism designed to complement refined interiors rather than clutter your cherished home living spaces.' },
  { icon: Heart, title: 'Thoughtful Innovation', text: 'Anatomically calibrated harness contours, whisker-fatigue-free ceramics, and orthopedic memory foam sleep sanctuaries.' },
  { icon: ShieldCheck, title: 'Planet-First Devotion', text: 'Sustainable botanical packaging, cruelty-free processes, and low-waste small-batch production that honors Mother Nature.' },
];

const CORE_VALUES = [
  { num: '01', title: 'Artisanal Craftsmanship', desc: 'Each piece begins with hand-selected vegetable-tanned leathers, buttery Italian velvets, and solid marine-grade brass hardware. Crafted in small batches by master artisans devoted to durable, heirloom-level stitching.', reverse: false },
  { num: '02', title: 'Comfort & Health First', desc: 'Veterinary anatomy guides every contour. From wide, shallow ceramic bowls that eliminate feline whisker fatigue to pressure-distributing harnesses tested on over fifty dog breeds, well-being is never an afterthought.', reverse: true },
  { num: '03', title: 'Durability Meets Everyday Life', desc: 'Pet luxury must endure joyful mud puddles, spirited zoomies, and daily routine. We integrate water-resistant linings, washable slipcovers, and scratch-resilient finishes that look magnificent year after year.', reverse: false },
  { num: '04', title: 'Commitment to Safety', desc: 'Every batch is strictly lab-certified free of formaldehydes, phthalates, and lead-heavy dyes. Quick-release breakaway mechanisms safeguard tree-climbing cats, while reflective stitching protects night walkers.', reverse: true },
];

const GUARANTEE_BULLETS = [
  'Hand-inspected double-reinforced stitching that endures active daily play',
  'Certified non-toxic, pet-safe vegetable dyes free of harsh petrochemicals',
  'Whisper-quiet solid brass hardware that never jingles or alarms sensitive ears',
  'Eco-friendly archival keepsake unboxing with 100% recyclable components',
];

const TRUST_ITEMS = [
  { icon: Award, title: 'Premium Quality', text: 'Artisanal non-toxic craft' },
  { icon: ShieldCheck, title: 'Pet-Friendly Safe', text: '100% vet-vetted materials' },
  { icon: Truck, title: 'Express Delivery', text: `Free above ₹${SHIPPING.freeThresholdRupees}` },
  { icon: RefreshCw, title: `${RETURN_DAYS}-Day Returns`, text: 'Happiness guaranteed' },
];

const COMMUNITY_PHOTOS = [
  { alt: 'Pet companion wearing Velvet Tails essentials' },
  { alt: 'Feline lounging in plush velvet comfort' },
  { alt: 'Evening walk companion gear' },
  { alt: 'Curated velvet collar and brass hardware' },
];

export default function OurStoryPage() {
  usePageTitle('Our Story');

  return (
    <div className="space-y-14 md:space-y-[72px] lg:space-y-[88px] py-4 md:py-6 font-body text-velvet-ink text-base md:text-[17px] leading-[1.6] overflow-x-clip">
      <StoryHero />

      <Reveal><FounderNote /></Reveal>

      <Reveal><BeliefTiles items={BELIEFS} /></Reveal>

      <Reveal>
        <Container className="space-y-10 md:space-y-14">
          <SectionHeading eyebrow="ATELIER HERITAGE" title="Our Core" accent="Values" />
          {CORE_VALUES.map((val) => (
            <ValueRow key={val.num} {...val} />
          ))}
        </Container>
      </Reveal>

      <Reveal><GuaranteeBanner bullets={GUARANTEE_BULLETS} /></Reveal>

      <Reveal>
        <CtaBand
          eyebrow="OUR PURPOSE"
          title="Pets Are Family."
          body="And every family deserves to be treated with unconditional devotion, dignity, and comfortable luxury."
          primaryCta={{ label: 'Join The Velvet Tails', to: '/shop' }}
          align="center"
        />
      </Reveal>

      <Reveal><TrustStrip items={TRUST_ITEMS} /></Reveal>

      <Reveal>
        <PhotoGrid
          eyebrow="COMMUNITY & STORIES"
          title="As Seen on"
          accent="Pet Parents"
          subtitle="Tag @TheVelvetTails to share your companion's joyful moments"
          photos={COMMUNITY_PHOTOS}
        />
      </Reveal>

      <Reveal>
        <Container>
          <StickerCard fill="white" shadow="lg" className="rounded-[36px] p-7 sm:p-12 text-center space-y-4">
            <span className={recipes.eyebrow}>CURATED COMPLETE LUXURY</span>
            <h2 className="font-display font-semibold text-velvet-plum text-[28px] md:text-[40px] leading-[1.12]">
              Everything They Love.{' '}
              <span className="inline-block bg-velvet-golden text-velvet-plum px-3 py-0.5 rounded-2xl border-2 border-velvet-plum -rotate-2">
                Everything They Need.
              </span>
            </h2>
            <p className="text-sm md:text-base text-velvet-muted leading-relaxed max-w-lg mx-auto">
              From morning outdoor walks to cozy evening deep sleep snoozes, elevate every chapter of your companion&apos;s life.
            </p>
            <div className="pt-2">
              <Link to="/shop" className="inline-block">
                <Button variant="primary" size="lg">
                  Shop All
                </Button>
              </Link>
            </div>
          </StickerCard>
        </Container>
      </Reveal>

      <Reveal><NewsletterStrip /></Reveal>
    </div>
  );
}
