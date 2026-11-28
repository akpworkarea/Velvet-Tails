// Rounded sticker container with thick plum border and hard shadow; props: { children, fill = 'white', shadow = 'md', interactive = false, as = 'div', className = '', ...rest }.
import React from 'react';
import { cn } from '@/utils/cn';
import { recipes } from '@/theme/recipes';

const SHADOWS = {
  sm: 'shadow-sticker-sm',
  md: 'shadow-sticker-sm md:shadow-sticker',
  lg: 'shadow-sticker md:shadow-sticker-lg',
};

export default function StickerCard({
  children,
  fill = 'white',
  shadow = 'md',
  interactive = false,
  as = 'div',
  className = '',
  ...rest
}) {
  const Tag = as;
  return (
    <Tag
      className={cn(
        'border-3 border-velvet-plum rounded-card',
        recipes.cardFills[fill] || recipes.cardFills.white,
        SHADOWS[shadow] || SHADOWS.md,
        interactive && recipes.stickerInteractive,
        className
      )}
      {...rest}
    >
      {children}
    </Tag>
  );
}
