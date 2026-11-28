// Horizontal four-pill trust strip; props: { items = [] }.
import React from 'react';
import Container from './Container';
import StickerCard from '../ui/StickerCard';

export default function TrustStrip({ items = [] }) {
  if (!items.length) return null;

  return (
    <Container>
      <StickerCard fill="white" shadow="sm" className="p-5 sm:p-6">
        <ul className="grid grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-5">
          {items.map((item) => {
            const Icon = item.icon;
            return (
              <li key={item.title} className="flex items-start sm:items-center gap-3">
                <span className="w-11 h-11 rounded-full bg-velvet-golden border-2 border-velvet-plum text-velvet-plum flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5" />
                </span>
                <span className="min-w-0">
                  <span className="block text-xs font-extrabold uppercase tracking-wider text-velvet-plum leading-snug">
                    {item.title}
                  </span>
                  <span className="block text-xs text-velvet-muted leading-snug mt-0.5">{item.text}</span>
                </span>
              </li>
            );
          })}
        </ul>
      </StickerCard>
    </Container>
  );
}
