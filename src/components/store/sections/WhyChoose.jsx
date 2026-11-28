// Brand values grid with gold icon discs (2x2 mobile, 4 cols tablet/desktop); props: { eyebrow, title, accent, items = [] }.
import React from 'react';
import { Heart, ShieldCheck, Star, Truck } from 'lucide-react';
import Container from './Container';
import SectionHeading from '../ui/SectionHeading';
import StickerCard from '../ui/StickerCard';

const ICONS = {
  heart: Heart,
  shield: ShieldCheck,
  star: Star,
  truck: Truck,
};

export default function WhyChoose({
  eyebrow = 'THE VELVET STANDARD',
  title = 'Why Choose',
  accent = 'Velvet Tails',
  items = [],
}) {
  if (!items.length) return null;

  return (
    <Container>
      <SectionHeading eyebrow={eyebrow} title={title} accent={accent} />

      <ul className="grid grid-cols-2 md:grid-cols-4 gap-3.5 md:gap-6">
        {items.map((card) => {
          const Icon = typeof card.icon === 'string' ? ICONS[card.icon] || Heart : card.icon || Heart;
          return (
            <li key={card.title}>
              <StickerCard
                fill="white"
                shadow="sm"
                className="h-full p-5 md:p-6 flex flex-col items-center text-center gap-3"
              >
                <div className="w-14 h-14 rounded-full bg-velvet-golden border-3 border-velvet-plum text-velvet-plum flex items-center justify-center shrink-0">
                  <Icon className="w-6 h-6" />
                </div>
                <h3 className="font-display font-semibold text-sm md:text-base text-velvet-plum uppercase tracking-wide">
                  {card.title}
                </h3>
                <p className="text-xs md:text-sm text-velvet-muted leading-relaxed">{card.desc}</p>
              </StickerCard>
            </li>
          );
        })}
      </ul>
    </Container>
  );
}
