// Curated collection sticker tiles (horizontal scroller on mobile, 3-col tilted grid on desktop); props: { eyebrow, title, accent, items = [], loading = false }.
import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import Container from './Container';
import SectionHeading from '../ui/SectionHeading';
import StickerCard from '../ui/StickerCard';
import ImageFrame from '../ui/ImageFrame';
import Skeleton from '../ui/Skeleton';
import { cn } from '@/utils/cn';
import { recipes } from '@/theme/recipes';

export default function CollectionTiles({ eyebrow, title, accent, items = [], loading = false }) {
  if (loading) {
    return (
      <Container>
        <SectionHeading eyebrow={eyebrow} title={title} accent={accent} />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} rounded="rounded-card" className="aspect-4/3 border-3 border-velvet-plum" />
          ))}
        </div>
      </Container>
    );
  }
  if (!items.length) return null;

  return (
    <Container>
      <SectionHeading eyebrow={eyebrow} title={title} accent={accent} />

      <ul
        tabIndex={0}
        aria-label="Collections"
        className={cn(
          'flex gap-4 overflow-x-auto snap-x snap-mandatory no-scrollbar -mx-4 px-4 pb-3 md:mx-0 md:px-0 md:pb-0 md:grid md:grid-cols-3 md:gap-6 md:overflow-visible rounded-card',
          recipes.focusRing
        )}
      >
        {items.map((c) => (
          <li
            key={c.id || c.slug}
            className="w-[78%] shrink-0 snap-start md:w-auto lg:[&:nth-child(3n+1)]:-rotate-2 lg:[&:nth-child(3n+2)]:rotate-0 lg:[&:nth-child(3n)]:rotate-2 lg:hover:rotate-0 motion-safe:transition-transform duration-base ease-out"
          >
            <Link to={`/collections/${c.slug}`} className={cn('block h-full rounded-card', recipes.focusRing)}>
              <StickerCard fill="white" shadow="md" interactive className="h-full p-4 flex flex-col gap-3.5">
                <div className="relative">
                  <ImageFrame
                    src={c.image?.url}
                    alt={c.name}
                    aspect="4/3"
                    radius="sm"
                    outlined
                  />
                  {c.badgeLabel && (
                    <span className="absolute top-2.5 left-2.5 px-3 py-0.5 rounded-full bg-velvet-golden border-2 border-velvet-plum text-xs font-extrabold uppercase tracking-wider text-velvet-plum">
                      {c.badgeLabel}
                    </span>
                  )}
                </div>

                <div className="flex items-end justify-between gap-3 px-1 pb-1 mt-auto">
                  <div className="min-w-0">
                    {c.eyebrow && (
                      <p className="text-xs font-extrabold uppercase tracking-wider text-velvet-gold-ink mb-0.5">
                        {c.eyebrow}
                      </p>
                    )}
                    <h3 className="font-display font-semibold text-xl text-velvet-plum truncate">
                      {c.name}
                    </h3>
                    {c.productCount != null && (
                      <p className="text-xs text-velvet-muted font-bold">
                        {c.productCount} pieces
                      </p>
                    )}
                  </div>
                  <span className="w-11 h-11 min-w-[44px] min-h-[44px] shrink-0 rounded-full bg-velvet-lavender border-2 border-velvet-plum flex items-center justify-center text-velvet-plum">
                    <ArrowRight className="w-4 h-4" />
                  </span>
                </div>
              </StickerCard>
            </Link>
          </li>
        ))}
      </ul>
    </Container>
  );
}
