// Four-card Tag Shop trust strip (1 col mobile, 2 sm+, 4 lg+); props: { items = [] }.
import React from 'react';
import Container from './Container';
import StickerCard from '../ui/StickerCard';

export default function TrustStrip({ items = [] }) {
  if (!items.length) return null;

  return (
    <Container>
      <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <li key={item.title} className="h-full">
              <StickerCard
                fill="white"
                shadow="sm"
                className="h-full p-4 sm:p-5 flex items-center gap-3.5"
              >
                <span className="w-[42px] h-[42px] rounded-full bg-velvet-golden border-2 border-velvet-plum text-velvet-plum flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5" />
                </span>
                <span className="min-w-0">
                  <span className="block text-xs font-extrabold uppercase tracking-wider text-velvet-plum leading-snug">
                    {item.title}
                  </span>
                  <span className="block text-xs text-velvet-muted leading-snug mt-0.5">
                    {item.text}
                  </span>
                </span>
              </StickerCard>
            </li>
          );
        })}
      </ul>
    </Container>
  );
}
