// Hero section for Our Story page in Tag Shop style; props: { image }.
import React from 'react';
import { Link } from 'react-router-dom';
import { Sparkles } from 'lucide-react';
import Container from '../sections/Container';
import Breadcrumbs from '../ui/Breadcrumbs';
import StickerCard from '../ui/StickerCard';
import TagCard from '../ui/TagCard';
import ImageFrame from '../ui/ImageFrame';
import Button from '../ui/Button';

export default function StoryHero({ image }) {
  return (
    <Container className="pt-4 md:pt-6">
      <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Story' }]} />

      <StickerCard
        fill="lavenderDeep"
        shadow="lg"
        className="rounded-[36px] p-6 sm:p-10 lg:p-14 overflow-hidden"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          <div className="lg:col-span-7 space-y-5 text-center lg:text-left">
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2.5">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white border-3 border-velvet-plum text-xs font-extrabold uppercase tracking-[0.14em] text-velvet-gold-ink shadow-sticker-sm">
                <Sparkles className="w-3.5 h-3.5 text-velvet-purple shrink-0" />
                <span>OUR FOUNDING PHILOSOPHY</span>
              </div>
              <span className="inline-flex items-center px-3.5 py-1.5 rounded-full bg-velvet-purple text-white border-2 border-velvet-plum text-xs font-extrabold uppercase tracking-wider shadow-sticker-sm">
                Est. 2021
              </span>
            </div>

            <h1 className="font-display font-semibold text-velvet-plum leading-[1.08] text-[32px] md:text-[40px] lg:text-[48px]">
              Made for the Moments That{' '}
              <span className="inline-block bg-velvet-golden text-velvet-plum px-3.5 py-0.5 rounded-2xl border-3 border-velvet-plum -rotate-2">
                Truly Matter.
              </span>
            </h1>

            <p className="text-sm sm:text-base text-velvet-ink/85 leading-relaxed max-w-xl mx-auto lg:mx-0">
              At The Velvet Tails, we believe unconditional love deserves unconditional quality. We craft timeless accessories and whisper-soft essentials so you can celebrate life&apos;s purest bond with luxury that lasts.
            </p>

            <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center lg:justify-start pt-1">
              <a href="#founder-note" className="block w-full sm:w-auto sm:inline-block">
                <Button variant="primary" size="lg" className="w-full sm:w-auto">
                  Explore Story
                </Button>
              </a>
              <Link to="/shop" className="block w-full sm:w-auto sm:inline-block">
                <Button variant="secondary" size="lg" className="w-full sm:w-auto">
                  Explore Collections
                </Button>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5 flex justify-center">
            <TagCard
              rotate="hero"
              shadow="lg"
              hoverStraighten
              className="w-full max-w-[320px] sm:max-w-[340px] p-3.5 pt-0 pb-4"
            >
              <ImageFrame
                src={image}
                alt="Companion enjoying Velvet Tails accessories"
                aspect="4/5"
                radius="md"
                priority
                outlined
                className="w-full border-2"
              />
            </TagCard>
          </div>
        </div>
      </StickerCard>
    </Container>
  );
}
