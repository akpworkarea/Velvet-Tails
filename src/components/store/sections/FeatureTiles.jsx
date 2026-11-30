// Brand value feature tiles grid (2 cols mobile, 4 cols md+); props: { eyebrow, title, accent, subtitle, items = [] }.
import React from 'react';
import Container from './Container';
import SectionHeading from '../ui/SectionHeading';
import StickerCard from '../ui/StickerCard';

export default function FeatureTiles({ eyebrow, title, accent, subtitle, items = [] }) {
  if (!items.length) return null;

  return (
    <Container>
      <SectionHeading eyebrow={eyebrow} title={title} accent={accent} className="!mb-2" />
      {subtitle && <p className="text-center text-sm text-velvet-muted mb-8">{subtitle}</p>}

      <ul className="grid grid-cols-2 md:grid-cols-4 gap-3.5 md:gap-6 mt-6">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <li key={item.title} className="h-full">
              <StickerCard
                fill="white"
                shadow="sm"
                className="h-full p-5 md:p-6 flex flex-col items-center text-center gap-3"
              >
                <span className="w-14 h-14 rounded-full bg-velvet-golden border-3 border-velvet-plum text-velvet-plum flex items-center justify-center shrink-0">
                  <Icon className="w-6 h-6" />
                </span>
                <h3 className="font-display font-semibold text-sm md:text-base uppercase tracking-wide text-velvet-plum leading-snug">
                  {item.title}
                </h3>
                <p className="text-xs md:text-sm text-velvet-muted leading-relaxed">{item.text}</p>
              </StickerCard>
            </li>
          );
        })}
      </ul>
    </Container>
  );
}
