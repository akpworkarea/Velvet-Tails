// Community square photo sticker grid with alternating 2deg tilt (2 cols mobile, 4 cols md+); props: { eyebrow, title, accent, subtitle, photos = [] }.
import React from 'react';
import Container from './Container';
import SectionHeading from '../ui/SectionHeading';
import ImageFrame from '../ui/ImageFrame';
import { cn } from '@/utils/cn';

export default function PhotoGrid({
  eyebrow,
  title,
  accent,
  subtitle,
  photos = [],
}) {
  if (!photos.length) return null;

  return (
    <Container>
      <SectionHeading eyebrow={eyebrow} title={title} accent={accent} className="!mb-2" />
      {subtitle && (
        <p className="text-center text-sm text-velvet-muted mb-8 max-w-md mx-auto">
          {subtitle}
        </p>
      )}

      <ul className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
        {photos.map((photo, idx) => (
          <li
            key={idx}
            className={cn(
              'motion-safe:transition-transform duration-base ease-out',
              idx % 2 === 0
                ? 'motion-safe:-rotate-2 motion-safe:hover:rotate-0'
                : 'motion-safe:rotate-2 motion-safe:hover:rotate-0'
            )}
          >
            <ImageFrame
              src={photo.src}
              alt={photo.alt || ''}
              aspect="square"
              radius="md"
              outlined
              className="w-full rounded-card shadow-sticker-sm md:shadow-sticker"
              imgClassName="motion-safe:hover:scale-105 motion-safe:transition-transform duration-slow"
            />
          </li>
        ))}
      </ul>
    </Container>
  );
}
