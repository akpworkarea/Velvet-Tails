// Tag Shop hero section for Dogs/Cats landing page; props: { petSlug, petName, pet, content, hasEditorial, featured }.
import React from 'react';
import { Link } from 'react-router-dom';
import { PawPrint, Sparkles } from 'lucide-react';
import Container from '../sections/Container';
import StickerCard from '../ui/StickerCard';
import TagCard from '../ui/TagCard';
import ImageFrame from '../ui/ImageFrame';
import Button from '../ui/Button';
import { cn } from '@/utils/cn';
import { recipes } from '@/theme/recipes';

export default function PetHero({
  petSlug,
  petName,
  pet,
  content,
  hasEditorial,
  featured = null,
}) {
  const featuredImg = featured?.images?.[0]?.url || featured?.images?.[0] || '';

  return (
    <Container className="pt-4 md:pt-6">
      <StickerCard
        fill="lavenderDeep"
        shadow="lg"
        className="rounded-[36px] p-6 sm:p-10 lg:p-14 overflow-hidden"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
          <div className="lg:col-span-7 space-y-5 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white border-3 border-velvet-plum text-xs font-extrabold uppercase tracking-[0.14em] text-velvet-gold-ink shadow-sticker-sm">
              <Sparkles className="w-3.5 h-3.5 text-velvet-purple shrink-0" />
              <span>{hasEditorial ? content.hero.eyebrow : 'THE VELVET TAILS ATELIER'}</span>
            </div>

            <h1 className="font-display font-semibold text-velvet-plum leading-[1.08] text-[40px] md:text-[56px] lg:text-[60px]">
              {hasEditorial ? content.hero.title : 'Shop For'}{' '}
              <span className="inline-block bg-velvet-golden text-velvet-plum px-3.5 py-0.5 rounded-2xl border-3 border-velvet-plum -rotate-1">
                {hasEditorial ? content.hero.accent : `${petName}.`}
              </span>
            </h1>

            <p className="text-sm sm:text-base text-velvet-ink/85 leading-relaxed max-w-xl mx-auto lg:mx-0">
              {hasEditorial ? content.hero.subtitle : pet?.description}
            </p>

            {hasEditorial && content.hero.chips?.length > 0 && (
              <ul className="flex flex-wrap gap-2 justify-center lg:justify-start pt-1">
                {content.hero.chips.map((chip) => (
                  <li
                    key={chip}
                    className="inline-flex items-center px-3.5 py-1.5 rounded-full bg-white border-2 border-velvet-plum text-xs font-extrabold uppercase tracking-wider text-velvet-plum"
                  >
                    {chip}
                  </li>
                ))}
              </ul>
            )}

            <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center lg:justify-start pt-1">
              <a href="#catalog" className="block w-full sm:w-auto sm:inline-block">
                <Button variant="primary" size="lg" className="w-full sm:w-auto">
                  Shop Now
                </Button>
              </a>
              <Link to={`/shop?pet=${petSlug}`} className="block w-full sm:w-auto sm:inline-block">
                <Button variant="secondary" size="lg" className="w-full sm:w-auto">
                  Explore All
                </Button>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5 flex justify-center">
            <div className="relative w-full max-w-[300px] sm:max-w-[340px] pb-10 sm:pb-8">
              <TagCard rotate="hero" shadow="lg" hoverStraighten className="w-full p-3.5 pt-0 pb-4">
                <ImageFrame
                  src={pet?.image?.url}
                  alt={petName}
                  aspect="4/5"
                  radius="md"
                  priority
                  outlined
                  className="w-full border-2"
                />
              </TagCard>

              {featured && (
                <Link
                  to={`/products/${featured.slug || featured._id}`}
                  className={cn(
                    'absolute left-1/2 -translate-x-1/2 bottom-0 sm:left-auto sm:translate-x-0 sm:-left-6 w-[92%] sm:w-72 flex items-center gap-3 bg-white rounded-full p-2.5 pr-4 border-3 border-velvet-plum shadow-sticker-sm',
                    recipes.stickerInteractive,
                    recipes.focusRing
                  )}
                >
                  <span className="w-12 h-12 rounded-full bg-velvet-lavender border-2 border-velvet-plum overflow-hidden shrink-0 flex items-center justify-center">
                    {featuredImg ? (
                      <img src={featuredImg} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <PawPrint className="w-5 h-5 text-velvet-purple/50" />
                    )}
                  </span>
                  <span className="min-w-0 flex-1 text-left">
                    <span className="block text-xs font-extrabold uppercase tracking-wider text-velvet-gold-ink">
                      Featured curation
                    </span>
                    <span className="block font-display font-semibold text-sm text-velvet-plum truncate">
                      {featured.title}
                    </span>
                  </span>
                </Link>
              )}
            </div>
          </div>
        </div>
      </StickerCard>
    </Container>
  );
}
