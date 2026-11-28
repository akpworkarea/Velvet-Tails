// Round outlined category sticker grid (3 cols mobile/tablet, 6 cols desktop); props: { eyebrow, title, accent, items = [] }.
import React from 'react';
import { Link } from 'react-router-dom';
import Container from './Container';
import SectionHeading from '../ui/SectionHeading';
import ImageFrame from '../ui/ImageFrame';
import { cn } from '@/utils/cn';
import { recipes } from '@/theme/recipes';

export default function CategoryCircles({ eyebrow, title, accent, items = [] }) {
  if (!items.length) return null;

  return (
    <Container>
      <SectionHeading eyebrow={eyebrow} title={title} accent={accent} />

      <ul className="grid grid-cols-3 lg:grid-cols-6 gap-4 md:gap-6">
        {items.map((item) => (
          <li key={item.to + item.label}>
            <Link
              to={item.to}
              className={cn(
                'group flex flex-col items-center text-center gap-3 p-1 rounded-2xl',
                recipes.focusRing
              )}
            >
              <div className="w-full max-w-[144px] rounded-full shadow-sticker-sm motion-safe:transition-transform duration-base ease-out motion-safe:group-hover:-rotate-6">
                <ImageFrame
                  src={item.img}
                  alt={item.label}
                  aspect="square"
                  radius="full"
                  outlined
                  className="w-full"
                />
              </div>
              <span className="font-display font-semibold text-sm text-velvet-plum group-hover:text-velvet-purple transition-colors leading-snug">
                {item.label}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </Container>
  );
}
