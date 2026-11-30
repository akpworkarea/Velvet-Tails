// Round outlined category sticker grid for landing and collection pages; props: { eyebrow, title, accent, subtitle, items = [], gridClass = 'grid-cols-3 md:grid-cols-6' }.
import React from 'react';
import { Link } from 'react-router-dom';
import Container from './Container';
import ArchImage from './ArchImage';
import SectionHeading from '../ui/SectionHeading';
import { cn } from '@/utils/cn';
import { recipes } from '@/theme/recipes';

export default function CategoryArchGrid({
  eyebrow,
  title,
  accent,
  subtitle,
  items = [],
  gridClass = 'grid-cols-3 md:grid-cols-6',
}) {
  if (!items.length) return null;

  return (
    <Container>
      <SectionHeading eyebrow={eyebrow} title={title} accent={accent} className="!mb-2" />
      {subtitle && <p className="text-center text-sm text-velvet-muted mb-8">{subtitle}</p>}

      <ul className={cn('grid gap-x-4 sm:gap-x-6 gap-y-7 sm:gap-y-9 mt-6', gridClass)}>
        {items.map((item, idx) => (
          <li key={item.to + item.label}>
            <Link
              to={item.to}
              className={cn(
                'group flex flex-col items-center text-center gap-2.5 rounded-2xl p-1',
                recipes.focusRing
              )}
            >
              <div className="w-full max-w-[144px] aspect-square rounded-full shadow-sticker-sm motion-safe:transition-transform duration-base ease-out motion-safe:group-hover:-rotate-6">
                <ArchImage
                  src={item.img}
                  alt={item.label}
                  icon={item.icon}
                  shape="circle"
                  tone={idx}
                  className="w-full h-full"
                  imgClassName="motion-safe:group-hover:scale-105 motion-safe:transition-transform duration-slow"
                />
              </div>
              <span className="font-body font-extrabold text-base text-velvet-plum group-hover:text-velvet-purple transition-colors leading-snug">
                {item.label}
              </span>
              {item.count != null && (
                <span className="text-xs font-extrabold uppercase tracking-wider text-velvet-gold-ink -mt-1.5">
                  {item.count} pieces
                </span>
              )}
            </Link>
          </li>
        ))}
      </ul>
    </Container>
  );
}
