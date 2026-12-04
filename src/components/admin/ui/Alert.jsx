// Plum Console inline alert banner with glyph disc and optional dismiss; props: { tone = 'error', children, onClose, className = '' }.
import React from 'react';
import { Check, X } from 'lucide-react';
import { cn } from '@/utils/cn';

const TONES = {
  error: {
    box: 'bg-white border border-velvet-plum text-velvet-plum',
    disc: 'bg-velvet-golden text-velvet-plum',
    role: 'alert',
    glyph: '!',
  },
  success: {
    box: 'bg-velvet-lavender-deep border border-velvet-plum text-velvet-plum',
    disc: 'bg-velvet-golden text-velvet-plum',
    role: 'status',
    glyph: 'check',
  },
  warning: {
    box: 'bg-velvet-lavender border border-dashed border-velvet-plum text-velvet-plum',
    disc: 'bg-velvet-golden text-velvet-plum',
    role: 'status',
    glyph: '!',
  },
};

export default function Alert({ tone = 'error', children, onClose, className = '' }) {
  const cfg = TONES[tone] || TONES.warning;

  return (
    <div
      role={cfg.role}
      className={cn(
        'flex items-start justify-between gap-3 p-3.5 rounded-console-md text-[13px] font-semibold',
        cfg.box,
        className
      )}
    >
      <div className="flex items-start gap-2.5 min-w-0">
        <span
          aria-hidden="true"
          className={cn(
            'w-5 h-5 rounded-full border border-velvet-plum inline-flex items-center justify-center shrink-0 text-[11px] font-extrabold leading-none mt-0.5',
            cfg.disc
          )}
        >
          {cfg.glyph === 'check' ? <Check className="w-3 h-3" strokeWidth={3} /> : cfg.glyph}
        </span>
        <span className="whitespace-pre-line leading-snug">{children}</span>
      </div>
      {onClose && (
        <button
          type="button"
          aria-label="Dismiss"
          onClick={onClose}
          className="w-11 h-11 md:w-8 md:h-8 min-w-[44px] min-h-[44px] md:min-w-[32px] md:min-h-[32px] -my-1.5 -mr-1.5 inline-flex items-center justify-center rounded-console text-velvet-plum hover:bg-velvet-lavender transition-colors duration-fast focus-visible:outline-none focus-visible:border-velvet-purple focus-visible:ring-2 focus-visible:ring-velvet-purple/20 shrink-0"
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
