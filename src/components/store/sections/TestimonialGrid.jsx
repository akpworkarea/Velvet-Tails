// Customer testimonial speech-bubble grid; props: { eyebrow, title, accent, subtitle, items = [] }.
import React from 'react';
import { Star } from 'lucide-react';
import Container from './Container';
import SectionHeading from '../ui/SectionHeading';
import Bubble from '../ui/Bubble';
import Badge from '../ui/Badge';

export default function TestimonialGrid({ eyebrow, title, accent, subtitle, items = [] }) {
  if (!items.length) return null;

  return (
    <Container>
      <SectionHeading eyebrow={eyebrow} title={title} accent={accent} className="!mb-2" />
      {subtitle && <p className="text-center text-xs sm:text-sm text-velvet-muted mb-8">{subtitle}</p>}

      <ul className="flex gap-4 overflow-x-auto snap-x snap-mandatory no-scrollbar -mx-4 px-4 pb-3 md:mx-0 md:px-0 md:pb-0 md:grid md:grid-cols-3 md:gap-6 md:overflow-visible">
        {items.map((t) => (
          <li
            key={`${t.name}-${t.text.slice(0, 10)}`}
            className="w-[84%] min-[480px]:w-[64%] shrink-0 snap-start md:w-auto flex flex-col justify-between gap-5"
          >
            <Bubble tail="left" bodyClassName="p-6 space-y-3">
              <div className="flex text-velvet-golden gap-0.5" aria-label="5 out of 5 stars">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-current" />
                ))}
              </div>
              <p className="text-xs sm:text-sm text-velvet-ink leading-relaxed">“{t.text}”</p>
            </Bubble>

            <div className="flex items-center gap-3 px-2">
              <span className="w-10 h-10 rounded-full bg-velvet-lavender border-2 border-velvet-plum text-velvet-plum flex items-center justify-center font-display font-semibold text-sm shrink-0">
                {t.initials}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-display font-semibold text-sm text-velvet-plum truncate">
                  {t.name}
                </span>
                <span className="block text-xs text-velvet-muted truncate">{t.pet}</span>
              </span>
              <Badge variant="gold">Verified</Badge>
            </div>
          </li>
        ))}
      </ul>
    </Container>
  );
}
