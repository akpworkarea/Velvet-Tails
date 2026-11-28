// Collection landing hero with breadcrumbs and optional featured pick sticker; props: { breadcrumbs = [], badge, title, accent, description, primaryCta, secondaryCta, proof, image, imageAlt = '', icon = Cat, featured = null }.
import React from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, Cat, PawPrint } from 'lucide-react';
import Container from './Container';
import ArchImage from './ArchImage';
import Breadcrumbs from '../ui/Breadcrumbs';
import StickerCard from '../ui/StickerCard';
import Button from '../ui/Button';
import { formatPrice } from '@/utils/formatters';
import { cn } from '@/utils/cn';
import { recipes } from '@/theme/recipes';

export default function CollectionHero({
  breadcrumbs = [],
  badge,
  title,
  accent,
  description,
  primaryCta,
  secondaryCta,
  proof,
  image,
  imageAlt = '',
  icon = Cat,
  featured = null,
}) {
  const featuredImg = featured?.images?.[0]?.url || featured?.images?.[0] || '';

  return (
    <Container className="pt-4 sm:pt-6">
      <Breadcrumbs items={breadcrumbs} />

      <StickerCard fill="lavender" shadow="lg" className="p-6 sm:p-10 lg:p-14 overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
          <div className="lg:col-span-7 space-y-5 text-center lg:text-left">
            {badge && (
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white border-3 border-velvet-plum text-xs font-extrabold uppercase tracking-widest text-velvet-gold-ink shadow-sticker-sm">
                <Sparkles className="w-3.5 h-3.5 text-velvet-purple" />
                <span>{badge}</span>
              </div>
            )}

            <h1 className="font-display font-semibold text-velvet-plum leading-[1.08] text-4xl sm:text-5xl lg:text-6xl">
              {title}
              {accent && (
                <span className="inline-block mt-2 bg-velvet-golden text-velvet-plum px-3.5 py-0.5 rounded-2xl border-3 border-velvet-plum -rotate-1 text-3xl sm:text-4xl lg:text-5xl">
                  {accent}
                </span>
              )}
            </h1>

            {description && (
              <p className="text-sm sm:text-base text-velvet-muted leading-relaxed max-w-xl mx-auto lg:mx-0">
                {description}
              </p>
            )}

            <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center lg:justify-start pt-1">
              {primaryCta && (
                <a href={primaryCta.href} className="inline-block">
                  <Button variant="primary" size="lg" className="w-full sm:w-auto">
                    {primaryCta.label}
                  </Button>
                </a>
              )}
              {secondaryCta && (
                <Link to={secondaryCta.to} className="inline-block">
                  <Button variant="secondary" size="lg" className="w-full sm:w-auto">
                    {secondaryCta.label}
                  </Button>
                </Link>
              )}
            </div>

            {proof && <p className="text-xs font-bold text-velvet-muted pt-1">{proof}</p>}
          </div>

          <div className="lg:col-span-5 flex justify-center">
            <div className="relative w-full max-w-[300px] sm:max-w-[340px] pb-8 sm:pb-6">
              <ArchImage
                src={image}
                alt={imageAlt}
                icon={icon}
                className="w-full aspect-4/5 shadow-sticker"
              />

              {featured && (
                <Link
                  to={`/products/${featured.slug || featured._id}`}
                  className={cn(
                    'absolute left-1/2 -translate-x-1/2 bottom-0 sm:left-auto sm:translate-x-0 sm:-left-8 w-[88%] sm:w-72 flex items-center gap-3 bg-white rounded-2xl p-3 border-3 border-velvet-plum shadow-sticker-sm',
                    recipes.stickerInteractive,
                    recipes.focusRing
                  )}
                >
                  <span className="w-12 h-12 rounded-xl bg-velvet-lavender border-2 border-velvet-plum overflow-hidden shrink-0 flex items-center justify-center">
                    {featuredImg ? (
                      <img src={featuredImg} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <PawPrint className="w-6 h-6 text-velvet-purple/50" />
                    )}
                  </span>
                  <span className="min-w-0 flex-1 text-left">
                    <span className="block text-xs font-extrabold uppercase tracking-wider text-velvet-gold-ink">
                      Handcrafted pick
                    </span>
                    <span className="block font-display font-semibold text-sm text-velvet-plum truncate">
                      {featured.title}
                    </span>
                  </span>
                  <span className="font-display font-semibold text-sm text-velvet-purple shrink-0">
                    {formatPrice(featured.price)}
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
