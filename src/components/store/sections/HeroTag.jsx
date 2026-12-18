// Above-the-fold Tag Shop hero with hanging hero tag card and category chip rail; props: { eyebrow, title, titleAccent, subtitle, body, primaryCta, secondaryCta, image, imageAlt, chips = [] }.
import React from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, ArrowRight } from 'lucide-react';
import Container from './Container';
import TagCard from '../ui/TagCard';
import ImageFrame from '../ui/ImageFrame';
import Button from '../ui/Button';
import { cn } from '@/utils/cn';
import { recipes } from '@/theme/recipes';

const isExternal = (url = '') => /^https?:\/\//i.test(url);

function HeroCta({ cta, variant = 'primary' }) {
  if (!cta?.to || !cta?.label) return null;
  if (isExternal(cta.to)) {
    return (
      <a href={cta.to} target="_blank" rel="noopener noreferrer" className="block w-full sm:w-auto sm:inline-block">
        <Button variant={variant} size="lg" className="w-full sm:w-auto">
          <span>{cta.label}</span>
          <ArrowRight className="w-4 h-4" />
        </Button>
      </a>
    );
  }
  return (
    <Link to={cta.to} className="block w-full sm:w-auto sm:inline-block">
      <Button variant={variant} size="lg" className="w-full sm:w-auto">
        <span>{cta.label}</span>
        <ArrowRight className="w-4 h-4" />
      </Button>
    </Link>
  );
}

export default function HeroTag({
  eyebrow,
  title,
  titleAccent,
  subtitle,
  body,
  primaryCta,
  secondaryCta,
  image,
  imageAlt = 'Featured pet accessory from The Velvet Tails',
  chips = [],
}) {
  return (
    <Container className="pt-4 md:pt-8">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-10 lg:gap-14 items-center">
        {/* Copy column */}
        <div className="md:col-span-7 space-y-5 text-center md:text-left">
          {eyebrow && (
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white border-3 border-velvet-plum shadow-sticker-sm text-xs md:text-[13px] font-extrabold uppercase tracking-[0.14em] text-velvet-gold-ink">
              <Sparkles className="w-3.5 h-3.5 text-velvet-purple shrink-0" />
              <span>{eyebrow}</span>
            </div>
          )}

          <h1 className="font-display font-semibold text-[40px] md:text-[56px] lg:text-[76px] leading-[1.05] tracking-tight text-velvet-plum">
            {title}
            {titleAccent && (
              <>
                {' '}
                <span className="inline-block bg-velvet-golden text-velvet-plum px-3.5 py-0.5 rounded-2xl border-3 border-velvet-plum -rotate-1">
                  {titleAccent}
                </span>
              </>
            )}
          </h1>

          {subtitle && (
            <p className="font-display font-medium text-lg md:text-xl text-velvet-purple">
              {subtitle}
            </p>
          )}

          {body && (
            <p className="text-sm md:text-base text-velvet-muted max-w-xl mx-auto md:mx-0 leading-relaxed">
              {body}
            </p>
          )}

          <div className="flex flex-col sm:flex-row flex-wrap gap-3.5 justify-center md:justify-start pt-1">
            <HeroCta cta={primaryCta} variant="primary" />
            <HeroCta cta={secondaryCta} variant="secondary" />
          </div>
        </div>

        {/* Hanging hero tag card */}
        <div className="md:col-span-5 flex justify-center">
          <TagCard
            rotate="hero"
            shadow="lg"
            hoverStraighten
            className="w-full max-w-[320px] md:max-w-[380px] p-4 pt-0 pb-5"
          >
            <ImageFrame
              src={image}
              alt={imageAlt}
              aspect="4/5"
              radius="md"
              priority
              outlined
              className="w-full"
            />
            <div className="pt-3.5 px-1 flex items-center justify-between gap-2">
              <span className="font-display font-semibold text-sm text-velvet-plum">
                The Velvet Tails
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-velvet-golden border-2 border-velvet-plum text-xs font-extrabold uppercase tracking-wider text-velvet-plum">
                Tag Shop
              </span>
            </div>
          </TagCard>
        </div>
      </div>

      {/* Category chip strip beneath hero */}
      {chips.length > 0 && (
        <nav aria-label="Quick categories" className="mt-8 md:mt-12">
          <ul
            tabIndex={0}
            aria-label="Category filters"
            className={cn(
              'flex items-center gap-3 overflow-x-auto no-scrollbar -mx-4 px-4 pb-2 md:mx-0 md:px-0 md:pb-0 md:flex-wrap md:justify-center rounded-2xl',
              recipes.focusRing
            )}
          >
            {chips.map((chip) => (
              <li key={chip.to + chip.label} className="shrink-0 max-w-full">
                <Link
                  to={chip.to}
                  className={cn(
                    'inline-flex items-center px-5 py-2.5 min-h-[44px] rounded-full bg-white border-3 border-velvet-plum shadow-sticker-sm text-xs font-extrabold uppercase tracking-wider text-velvet-plum hover:bg-velvet-golden transition-colors whitespace-nowrap max-w-full',
                    recipes.stickerInteractive,
                    recipes.focusRing
                  )}
                >
                  <span className="truncate">{chip.label}</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </Container>
  );
}
