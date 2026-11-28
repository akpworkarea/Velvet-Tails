// Editorial sticker cards grid; props: { eyebrow, title, accent, subtitle, items = [] }.
import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import Container from './Container';
import ArchImage from './ArchImage';
import SectionHeading from '../ui/SectionHeading';
import StickerCard from '../ui/StickerCard';
import { cn } from '@/utils/cn';
import { recipes } from '@/theme/recipes';

export default function EditorialCards({ eyebrow, title, accent, subtitle, items = [] }) {
  if (!items.length) return null;

  return (
    <Container>
      <SectionHeading eyebrow={eyebrow} title={title} accent={accent} className="!mb-2" />
      {subtitle && <p className="text-center text-xs sm:text-sm text-velvet-muted mb-8">{subtitle}</p>}

      <ul className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-6">
        {items.map((item, idx) => (
          <li key={item.title}>
            <Link to={item.to} className={cn('group block h-full rounded-card', recipes.focusRing)}>
              <StickerCard fill="white" shadow="sm" interactive className="h-full p-3 sm:p-4 flex flex-col gap-3">
                <ArchImage
                  src={item.img}
                  alt=""
                  icon={item.icon}
                  shape="rounded"
                  tone={idx}
                  className="aspect-square sm:aspect-4/3"
                  imgClassName="motion-safe:group-hover:scale-105 motion-safe:transition-transform duration-slow"
                />
                <span className="flex flex-col flex-1 gap-1.5 px-1">
                  <span className="font-display font-semibold text-base text-velvet-plum group-hover:text-velvet-purple transition-colors">
                    {item.title}
                  </span>
                  <span className="text-xs text-velvet-muted leading-relaxed flex-1">{item.text}</span>
                  <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-velvet-purple pt-1">
                    Explore <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </span>
              </StickerCard>
            </Link>
          </li>
        ))}
      </ul>
    </Container>
  );
}
