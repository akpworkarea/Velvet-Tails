// Customer testimonial StickerCard grid (1 col mobile, 3 cols md+); props: { eyebrow, title, accent, subtitle, items = [] }.
import React from 'react';
import { Check, Star } from 'lucide-react';
import Container from './Container';
import SectionHeading from '../ui/SectionHeading';
import StickerCard from '../ui/StickerCard';
import { cn } from '@/utils/cn';

export default function TestimonialGrid({ eyebrow, title, accent, subtitle, items = [] }) {
  if (!items.length) return null;

  return (
    <Container>
      <SectionHeading eyebrow={eyebrow} title={title} accent={accent} className="!mb-2" />
      {subtitle && <p className="text-center text-sm text-velvet-muted mb-8">{subtitle}</p>}

      <ul className="grid grid-cols-1 md:grid-cols-3 gap-5 md:gap-6 mt-6">
        {items.map((t, idx) => {
          const quoteText = t.text || t.body || '';
          const petLine = t.pet || [t.petName, t.petBreed].filter(Boolean).join(' · ');
          const rating = t.rating || 5;
          const isVerified = t.verified !== false;

          return (
            <li key={t.id || t._id || `${t.name}-${idx}`} className="h-full">
              <StickerCard
                fill="white"
                shadow="sm"
                className="h-full p-5 sm:p-6 flex flex-col justify-between gap-5"
              >
                <div className="space-y-3">
                  <div
                    className="flex items-center text-velvet-gold-ink gap-0.5"
                    aria-label={`${rating} out of 5 stars`}
                  >
                    {[1, 2, 3, 4, 5].map((n) => (
                      <Star
                        key={n}
                        className={cn('w-4 h-4 fill-current', n > rating && 'opacity-25')}
                      />
                    ))}
                  </div>
                  <blockquote className="text-sm text-velvet-ink leading-relaxed">
                    “{quoteText}”
                  </blockquote>
                </div>

                <div className="flex items-center gap-3 pt-4 border-t-2 border-dashed border-velvet-plum/20">
                  <span className="w-10 h-10 rounded-full bg-velvet-golden border-2 border-velvet-plum text-velvet-plum flex items-center justify-center font-display font-semibold text-sm shrink-0">
                    {t.initials}
                  </span>
                  <div className="min-w-0 flex-1">
                    <span className="block font-display font-semibold text-sm text-velvet-plum truncate">
                      {t.name}
                    </span>
                    {petLine && (
                      <span className="block text-xs text-velvet-muted truncate">{petLine}</span>
                    )}
                  </div>
                  {isVerified && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-velvet-lavender-deep border-2 border-velvet-plum text-xs font-extrabold uppercase tracking-wider text-velvet-plum shrink-0">
                      <Check className="w-3 h-3" />
                      <span>Verified</span>
                    </span>
                  )}
                </div>
              </StickerCard>
            </li>
          );
        })}
      </ul>
    </Container>
  );
}
