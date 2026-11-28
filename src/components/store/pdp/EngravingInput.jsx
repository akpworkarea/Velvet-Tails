// Engraving lines with live counters + client validation of the allowed character set (guide §8.1)
import React from 'react';
import { Sparkles } from 'lucide-react';
import { engravingError } from '@/utils/engraving';
import { formatPrice } from '@/utils/formatters';

export default function EngravingInput({ cfg, lines, onChange }) {
  if (!cfg?.enabled) return null;
  const err = engravingError(cfg, lines);
  const set = (i, v) => onChange(lines.map((l, idx) => (idx === i ? v.slice(0, cfg.maxCharsPerLine) : l)));

  return (
    <fieldset className="rounded-2xl border border-velvet-line bg-velvet-cream/60 p-4 space-y-3">
      <legend className="px-2 inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-velvet-ink">
        <Sparkles className="w-3.5 h-3.5 text-velvet-golden-dark" /> {cfg.label || 'Engraving'}
        {cfg.required ? <span className="text-velvet-purple">*</span> : <span className="font-medium normal-case tracking-normal text-velvet-muted">(optional)</span>}
      </legend>
      <p className="text-[11px] text-velvet-muted">
        {cfg.fee > 0 ? `+ ${formatPrice(cfg.fee)} per item` : 'Included with your piece'}
        {cfg.instructions ? ` · ${cfg.instructions}` : ''}
      </p>
      {lines.map((l, i) => (
        <div key={i}>
          <label className="sr-only" htmlFor={`engr-${i}`}>Line {i + 1}</label>
          <div className="relative">
            <input
              id={`engr-${i}`}
              value={l}
              onChange={(e) => set(i, e.target.value)}
              placeholder={`Line ${i + 1}`}
              maxLength={cfg.maxCharsPerLine}
              autoComplete="off"
              className="w-full px-3.5 py-3 sm:py-2.5 pr-14 text-base sm:text-sm rounded-lg bg-white border border-velvet-line focus:outline-none focus:border-velvet-purple focus:ring-2 focus:ring-velvet-purple/20"
            />
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-velvet-muted tabular-nums">{l.length}/{cfg.maxCharsPerLine}</span>
          </div>
        </div>
      ))}
      {err && <p role="alert" className="text-[11px] text-red-600">{err}</p>}
    </fieldset>
  );
}
