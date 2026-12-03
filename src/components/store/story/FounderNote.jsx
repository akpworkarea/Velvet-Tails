// Founder's Note split feature for Our Story page; props: { image }.
import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import Container from '../sections/Container';
import StickerCard from '../ui/StickerCard';
import TagCard from '../ui/TagCard';
import ImageFrame from '../ui/ImageFrame';
import Button from '../ui/Button';
import { recipes } from '@/theme/recipes';

export default function FounderNote({ image }) {
  return (
    <Container id="founder-note">
      <StickerCard
        fill="white"
        shadow="md"
        className="p-5 sm:p-8 lg:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center"
      >
        <div className="lg:col-span-5 flex justify-center">
          <TagCard
            rotate="left"
            shadow="md"
            hoverStraighten
            className="w-full max-w-[420px] p-3.5 pt-0 pb-4"
          >
            <ImageFrame
              src={image}
              alt="Elena Vance, Founder with golden retriever"
              aspect="4/3"
              radius="md"
              outlined
              className="w-full border-2"
            />
            <p className="pt-3 px-2 text-center text-xs font-bold text-velvet-muted">
              Devoted to companion well-being
            </p>
          </TagCard>
        </div>

        <div className="lg:col-span-7 space-y-4">
          <span className={recipes.eyebrow}>FOUNDER&apos;S NOTE</span>

          <h2 className="font-display font-semibold text-velvet-plum text-[28px] md:text-[36px] leading-[1.12]">
            Because Every Pet Deserves{' '}
            <span className="inline-block bg-velvet-golden text-velvet-plum px-3 py-0.5 rounded-2xl border-2 border-velvet-plum -rotate-2">
              Something Special
            </span>
          </h2>

          <p className="text-sm md:text-base text-velvet-muted leading-relaxed">
            In 2021, The Velvet Tails began with a simple yet heartfelt observation: our pets give us unconditional love, yet their everyday essentials are often mass-produced, chemically treated, or aesthetically disconnected from our homes.
          </p>

          <p className="text-sm md:text-base text-velvet-muted leading-relaxed">
            We spent eighteen months partnering with veterinary ergonomic specialists and heritage textile weavers to create sensory-soft velvet accessories, whisker-friendly ceramics, and orthopedic sleep sanctuaries that celebrate this sacred bond.
          </p>

          <div className="pt-4 border-t-2 border-dashed border-velvet-plum/20 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <span className="w-12 h-12 rounded-full bg-velvet-golden border-3 border-velvet-plum text-velvet-plum flex items-center justify-center font-display font-semibold text-base shrink-0">
                EV
              </span>
              <div>
                <span className="font-display font-semibold text-base text-velvet-plum block">
                  Elena Vance
                </span>
                <span className="text-xs uppercase font-bold tracking-wider text-velvet-muted block">
                  Founder &amp; Creative Director · Est. 2021
                </span>
              </div>
            </div>

            <Link to="/shop" className="inline-block">
              <Button variant="primary" size="md">
                <span>Discover Collection</span>
                <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
          </div>
        </div>
      </StickerCard>
    </Container>
  );
}
