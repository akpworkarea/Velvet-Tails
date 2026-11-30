// Personalisation / engraving fieldset with live character counters and validation; props: { cfg, lines, onChange }.
import React from 'react';
import { Sparkles } from 'lucide-react';
import { engravingError } from '@/utils/engraving';
import { formatPrice } from '@/utils/formatters';
import InlineAlert from '../ui/InlineAlert';
import { cn } from '@/utils/cn';
import { recipes } from '@/theme/recipes';

export default function EngravingInput({ cfg, lines, onChange }) {
  if (!cfg?.enabled) return null;
  const err = engravingError(cfg, lines);
  const set = (i, v) =>
    onChange(lines.map((l, idx) => (idx === i ? v.slice(0, cfg.maxCharsPerLine) : l)));

  return (
    <fieldset className="rounded-3xl border-3 border-velvet-plum bg-velvet-lavender shadow-sticker-sm p-4 sm:p-5 space-y-3">
      <legend className="px-3 py-0.5 rounded-full bg-white border-2 border-velvet-plum inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-velvet-plum">
        <Sparkles className="w-3.5 h-3.5 text-velvet-gold-ink" />
        <span>{cfg.label || 'Engraving'}</span>
        {cfg.required ? (
          <span className="text-velvet-purple">*</span>
        ) : (
          <span className="font-semibold normal-case tracking-normal text-velvet-muted">
            (optional)
          </span>
        )}
      </legend>

      <p className="text-xs sm:text-sm font-semibold text-velvet-ink">
        {cfg.fee > 0 ? `+ ${formatPrice(cfg.fee)} per item` : 'Included with your piece'}
        {cfg.instructions ? ` · ${cfg.instructions}` : ''}
      </p>

      {lines.map((l, i) => (
        <div key={i}>
          <label className="sr-only" htmlFor={`engr-${i}`}>
            Line {i + 1}
          </label>
          <div className="relative">
            <input
              id={`engr-${i}`}
              value={l}
              onChange={(e) => set(i, e.target.value)}
              placeholder={`Line ${i + 1}`}
              maxLength={cfg.maxCharsPerLine}
              autoComplete="off"
              className={cn(
                'w-full h-[52px] pl-4 pr-16 text-base rounded-full bg-white border-3 border-velvet-plum text-velvet-ink placeholder:text-velvet-muted',
                recipes.focusRing
              )}
            />
            <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold text-velvet-muted tabular-nums">
              {l.length}/{cfg.maxCharsPerLine}
            </span>
          </div>
        </div>
      ))}

      <InlineAlert tone="error">{err}</InlineAlert>
    </fieldset>
  );
}
