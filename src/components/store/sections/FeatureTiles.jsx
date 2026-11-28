// Brand value feature tiles grid; props: { eyebrow, title, accent, subtitle, items = [] }.
import React from 'react';
import Container from './Container';
import SectionHeading from '../ui/SectionHeading';
import StickerCard from '../ui/StickerCard';

export default function FeatureTiles({ eyebrow, title, accent, subtitle, items = [] }) {
  if (!items.length) return null;

  return (
    <Container>
      <SectionHeading eyebrow={eyebrow} title={title} accent={accent} className="!mb-2" />
      {subtitle && <p className="text-center text-xs sm:text-sm text-velvet-muted mb-8">{subtitle}</p>}

      <ul className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-6">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <li key={item.title}>
              <StickerCard fill="white" shadow="sm" className="h-full p-5 sm:p-6 text-center space-y-3">
                <span className="mx-auto w-12 h-12 rounded-full bg-velvet-golden border-3 border-velvet-plum text-velvet-plum flex items-center justify-center">
                  <Icon className="w-5 h-5" />
                </span>
                <h3 className="font-display font-semibold text-sm uppercase tracking-wider text-velvet-plum leading-snug">
                  {item.title}
                </h3>
                <p className="text-xs sm:text-sm text-velvet-muted leading-relaxed">{item.text}</p>
              </StickerCard>
            </li>
          );
        })}
      </ul>
    </Container>
  );
}
