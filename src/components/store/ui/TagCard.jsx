// Hanging pet-tag card with punch-hole; props: { children, rotate = 'none', holeSize = 'md', shadow = 'md', hoverStraighten = false, as = 'div', className = '', ...rest }.
import React from 'react';
import { cn } from '@/utils/cn';

const ROTATIONS = {
  none: '',
  left: 'lg:-rotate-1',
  right: 'lg:rotate-1',
  hero: 'rotate-2 md:rotate-3',
};

const HOLES = {
  sm: 'w-5 h-5 mt-3 mb-2',
  md: 'w-[26px] h-[26px] mt-4 mb-3',
};

const SHADOWS = {
  sm: 'shadow-sticker-sm',
  md: 'shadow-sticker-sm md:shadow-sticker',
  lg: 'shadow-sticker md:shadow-sticker-lg',
};

export default function TagCard({
  children,
  rotate = 'none',
  holeSize = 'md',
  shadow = 'md',
  hoverStraighten = false,
  as = 'div',
  className = '',
  ...rest
}) {
  const Tag = as;
  return (
    <Tag
      className={cn(
        'relative flex flex-col bg-white border-3 border-velvet-plum rounded-tag-sm md:rounded-tag',
        SHADOWS[shadow] || SHADOWS.md,
        ROTATIONS[rotate] || '',
        hoverStraighten &&
          'motion-safe:transition-transform duration-base ease-out lg:hover:rotate-0 motion-safe:hover:-translate-y-0.5',
        className
      )}
      {...rest}
    >
      <span
        aria-hidden="true"
        className={cn(
          'mx-auto shrink-0 rounded-full border-3 border-velvet-plum bg-velvet-page',
          HOLES[holeSize] || HOLES.md
        )}
      />
      {children}
    </Tag>
  );
}
