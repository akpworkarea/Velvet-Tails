// Pet-parent review speech bubbles (horizontal scroller on mobile, 3 cols on tablet/desktop); props: { eyebrow, title, accent, items = [], loading = false }.
import React from 'react';
import { Link } from 'react-router-dom';
import { Star } from 'lucide-react';
import Container from './Container';
import SectionHeading from '../ui/SectionHeading';
import Bubble from '../ui/Bubble';
import Badge from '../ui/Badge';
import Skeleton from '../ui/Skeleton';
import { cn } from '@/utils/cn';
import { recipes } from '@/theme/recipes';

export default function TestimonialBubbles({
  eyebrow = 'VOICES OF LOVE',
  title = 'Loved by',
  accent = 'Pet Parents',
  items = [],
  loading = false,
}) {
  if (loading) {
    return (
      <Container>
        <SectionHeading eyebrow={eyebrow} title={title} accent={accent} />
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
    <Container>
      <SectionHeading eyebrow={eyebrow} title={title} accent={accent} />

      <ul
        tabIndex={0}
        aria-label="Customer testimonials"
        className={cn(
          'flex gap-4 overflow-x-auto snap-x snap-mandatory no-scrollbar -mx-4 px-4 pb-3 md:mx-0 md:px-0 md:pb-0 md:grid md:grid-cols-3 md:gap-6 md:overflow-visible rounded-card',
          recipes.focusRing
        )}
      >
        {items.map((t, idx) => (
          <li
            key={t.id || t._id || `${t.name}-${idx}`}
            className="w-[84%] shrink-0 snap-start md:w-auto flex flex-col justify-between gap-5"
          >
            <Bubble tail="left" bodyClassName="p-6 space-y-3">
              <div className="flex text-velvet-golden gap-0.5" aria-label={`${t.rating || 5} out of 5`}>
                {[1, 2, 3, 4, 5].map((i) => (
                  <Star
                    key={i}
                    className={cn('w-4 h-4 fill-current', i > (t.rating || 5) && 'opacity-25')}
                  />
                ))}
              </div>
              <blockquote className="text-sm text-velvet-ink leading-relaxed">
                “{t.body}”
              </blockquote>
              {t.product && (
                <Link
                  to={`/products/${t.product.slug}`}
                  className="inline-block text-xs font-extrabold text-velvet-purple hover:underline"
                >
                  on {t.product.title}
                </Link>
              )}
            </Bubble>

            <div className="flex items-center gap-3 px-2">
              <span className="w-10 h-10 rounded-full bg-velvet-lavender border-2 border-velvet-plum text-velvet-plum flex items-center justify-center font-display font-semibold text-sm shrink-0">
                {t.initials}
              </span>
              <div className="min-w-0 flex-1">
                <span className="block font-display font-semibold text-sm text-velvet-plum truncate">
                  {t.name}
                </span>
                <span className="block text-xs text-velvet-muted truncate">
                  {[t.petName, t.petBreed].filter(Boolean).join(' · ')}
                </span>
              </div>
              {t.verified && <Badge variant="gold">Verified</Badge>}
            </div>
          </li>
        ))}
      </ul>
    </Container>
  );
}
