// Speech-bubble card with rotated-square tail; props: { children, tail = 'left', fill = 'white', className = '', bodyClassName = '' }.
import React from 'react';
import { cn } from '@/utils/cn';

const TAIL_POSITIONS = {
  left: 'left-8',
  center: 'left-1/2 -translate-x-1/2',
};

export default function Bubble({
  children,
  tail = 'left',
  fill = 'white',
  className = '',
  bodyClassName = '',
}) {
  const bg = fill === 'lavender' ? 'bg-velvet-lavender' : 'bg-white';
  return (
    <div
      className={cn(
        'relative border-3 border-velvet-plum rounded-card shadow-sticker-sm md:shadow-sticker',
        bg,
        className
      )}
    >
      <div className={cn('relative z-10', bodyClassName)}>{children}</div>
      <span
        aria-hidden="true"
        className={cn(
          'absolute -bottom-[11px] w-5 h-5 border-r-3 border-b-3 border-velvet-plum rotate-45',
          bg,
          TAIL_POSITIONS[tail] || TAIL_POSITIONS.left
        )}
      />
    </div>
  );
}
