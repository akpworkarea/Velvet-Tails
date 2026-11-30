// Palette-only Tag Shop inline alert with icon disc and accessible role; props: { tone = 'error', role, onDismiss, dismissLabel = 'Dismiss', children, className = '' }.
import React, { forwardRef } from 'react';
import { Check, Info, X } from 'lucide-react';
import { cn } from '@/utils/cn';
import { recipes } from '@/theme/recipes';

const SOFT = {
  box: 'bg-velvet-lavender border-2 border-dashed border-velvet-plum rounded-2xl text-velvet-plum font-semibold',
  disc: 'bg-velvet-golden border-2 border-velvet-plum text-velvet-plum',
  defaultRole: 'status',
};

const TONES = {
  error: {
    box: 'bg-white border-3 border-velvet-plum rounded-2xl shadow-sticker-sm text-velvet-plum font-bold',
    disc: 'bg-velvet-golden border-2 border-velvet-plum text-velvet-plum',
    defaultRole: 'alert',
  },
  warn: SOFT,
  soft: SOFT,
  success: {
    box: 'bg-velvet-lavender-deep border-3 border-velvet-plum rounded-2xl shadow-sticker-sm text-velvet-plum font-bold',
    disc: 'bg-velvet-golden border-2 border-velvet-plum text-velvet-plum',
    defaultRole: 'status',
  },
  info: {
    box: 'bg-velvet-lavender border-3 border-velvet-plum rounded-2xl text-velvet-plum font-semibold',
    disc: 'bg-white border-2 border-velvet-plum text-velvet-purple',
    defaultRole: 'status',
  },
};

const InlineAlert = forwardRef(function InlineAlert(
  { tone = 'error', role, onDismiss, dismissLabel = 'Dismiss', children, className = '' },
  ref
) {
  if (!children) return null;
  const cfg = TONES[tone] || TONES.error;
  const showBang = tone === 'error' || tone === 'warn' || tone === 'soft';

  return (
    <div
      ref={ref}
      role={role || cfg.defaultRole}
      className={cn(
        'px-4 py-3 text-xs sm:text-sm flex items-start justify-between gap-3 font-body',
        cfg.box,
        className
      )}
    >
      <div className="flex items-start gap-3 min-w-0 flex-1">
        <span
          aria-hidden="true"
          className={cn(
            'w-6 h-6 rounded-full flex items-center justify-center text-xs font-extrabold shrink-0 mt-0.5',
            cfg.disc
          )}
        >
          {showBang ? '!' : tone === 'success' ? <Check className="w-3.5 h-3.5" strokeWidth={3} /> : <Info className="w-3.5 h-3.5" />}
        </span>
        <div className="min-w-0 leading-snug">{children}</div>
      </div>

      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label={dismissLabel}
          className={cn(
            'w-11 h-11 min-w-[44px] min-h-[44px] -my-2 -mr-2 rounded-full inline-flex items-center justify-center text-velvet-plum hover:bg-velvet-lavender-deep transition-colors shrink-0',
            recipes.focusRing
          )}
        >
          <X className="w-4 h-4" strokeWidth={2.5} />
        </button>
      )}
    </div>
  );
});

export default InlineAlert;
