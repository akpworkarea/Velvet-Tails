// Sticker-style pill badge; props: { children, variant = 'plum', className = '' }.
import React from 'react';
import { cn } from '@/utils/cn';

const STYLES = {
  plum: 'bg-velvet-plum text-white border-velvet-plum',
  purple: 'bg-velvet-purple text-white border-velvet-plum',
  gold: 'bg-velvet-golden text-velvet-plum border-velvet-plum',
  lavender: 'bg-velvet-lavender text-velvet-plum border-velvet-plum',
};

export default function Badge({ children, variant = 'plum', className = '' }) {
  if (!children) return null;

  return (
    <span
      className={cn(
        'inline-flex items-center px-3 py-0.5 text-xs tracking-wider uppercase font-body font-extrabold rounded-full border-2',
        STYLES[variant] || STYLES.purple,
        className
      )}
    >
      {children}
    </span>
  );
}
