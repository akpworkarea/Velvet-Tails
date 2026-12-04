// Status badge pairing token colors with an aria-hidden glyph; props: { tone = 'neutral', children, className = '' }.
import React from 'react';
import { cn } from '@/utils/cn';

const TONES = {
  good: {
    cls: 'bg-velvet-plum text-white border-velvet-plum',
    glyph: '✓',
  },
  warn: {
    cls: 'bg-velvet-golden text-velvet-plum border-velvet-plum',
    glyph: '!',
  },
  bad: {
    cls: 'bg-white text-velvet-plum border-dashed border-velvet-plum',
    glyph: '✕',
  },
  neutral: {
    cls: 'bg-velvet-lavender text-velvet-purple border-velvet-line',
    glyph: '',
  },
};

export default function StatusPill({ tone = 'neutral', children, className = '' }) {
  const cfg = TONES[tone] || TONES.neutral;

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full border text-[10.5px] font-extrabold uppercase tracking-wider leading-tight whitespace-nowrap',
        cfg.cls,
        className
      )}
    >
      {cfg.glyph && <span aria-hidden="true">{cfg.glyph}</span>}
      {children}
    </span>
  );
}
