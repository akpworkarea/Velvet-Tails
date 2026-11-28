// Horizontal offer sticker rail on mobile and 3-column sticker grid on tablet/desktop; props: { items = [], loading = false }.
import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import Container from './Container';
import StickerCard from '../ui/StickerCard';
import Skeleton from '../ui/Skeleton';
import { cn } from '@/utils/cn';
import { recipes } from '@/theme/recipes';

const FILLS = ['gold', 'white', 'lavenderDeep'];
const isExternal = (url = '') => /^https?:\/\//i.test(url);

export default function OfferStickers({ items = [], loading = false }) {
  if (loading) {
    return (
      <Container aria-label="Offers">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} rounded="rounded-card" className="h-44 border-3 border-velvet-plum" />
          ))}
        </div>
      </Container>
    );
  }
  if (!items.length) return null;

  return (
    <Container aria-label="Offers">
      <ul
        tabIndex={0}
        aria-label="Promotional offers"
        className={cn(
          'flex gap-4 overflow-x-auto snap-x snap-mandatory no-scrollbar -mx-4 px-4 pb-3 md:mx-0 md:px-0 md:pb-0 md:grid md:grid-cols-3 md:gap-6 md:overflow-visible rounded-card',
          recipes.focusRing
        )}
      >
        {items.map((b, idx) => {
          const fill = FILLS[idx % FILLS.length];
          const ctaCls = cn(
            'inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2 rounded-full bg-white border-2 border-velvet-plum text-xs font-extrabold uppercase tracking-wider text-velvet-plum hover:bg-velvet-plum hover:text-white transition-colors self-start',
            recipes.focusRing
          );

          return (
            <li key={b.id || b.title} className="w-[80%] shrink-0 snap-start md:w-auto">
              <StickerCard
                fill={fill}
                shadow="md"
                interactive
                className="h-full p-6 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2">
                  {b.eyebrow && (
                    <span className="inline-block px-2.5 py-0.5 rounded-full bg-white/90 border-2 border-velvet-plum text-xs font-extrabold uppercase tracking-wider text-velvet-plum">
                      {b.eyebrow}
                    </span>
                  )}
                  <h3 className="font-display font-semibold text-xl md:text-2xl leading-snug text-velvet-plum">
                    {b.title}
                  </h3>
                  {b.subtitle && (
                    <p className="text-sm text-velvet-ink/85 leading-relaxed">{b.subtitle}</p>
                  )}
                </div>

                {b.ctaUrl && b.ctaLabel && (
                  isExternal(b.ctaUrl) ? (
                    <a href={b.ctaUrl} target="_blank" rel="noopener noreferrer" className={ctaCls}>
                      <span>{b.ctaLabel}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </a>
                  ) : (
                    <Link to={b.ctaUrl} className={ctaCls}>
                      <span>{b.ctaLabel}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  )
                )}
              </StickerCard>
            </li>
          );
        })}
      </ul>
    </Container>
  );
}
