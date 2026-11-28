// Colour + size picker (guide §4.5 "Variant picker logic")
import React from 'react';
import { findVariant } from '@/utils/variants';

export default function VariantPicker({ product, color, size, onColor, onSize }) {
  const { variants = [], options = {} } = product;
  const colors = options.colors || [];
  const sizes = options.sizes || [];

  return (
    <div className="space-y-5">
      {colors.length > 0 && (
        <fieldset>
          <legend className="text-[11px] font-bold uppercase tracking-widest text-velvet-ink mb-2.5">
            Colour: <span className="font-medium normal-case tracking-normal text-velvet-muted">{color}</span>
          </legend>
          <div className="flex flex-wrap gap-3">
            {colors.map((c) => {
              const options = variants.filter((v) => v.color?.name === c.name);
              const anyStock = options.some((v) => v.inStock);
              const active = color === c.name;
              return (
                <button
                  key={c.name}
                  type="button"
                  onClick={() => onColor(c.name)}
                  title={`${c.name}${anyStock ? '' : ' – sold out'}`}
                  aria-label={`${c.name}${anyStock ? '' : ', sold out'}`}
                  aria-pressed={active}
                  className={`relative w-9 h-9 rounded-full border-2 transition-all ${active ? 'border-velvet-purple ring-2 ring-velvet-purple/30 scale-110' : 'border-velvet-line hover:border-velvet-purple/50'} ${anyStock ? '' : 'opacity-50'}`}
                  style={{ backgroundColor: c.hex || '#ddd' }}
                >
                  {!anyStock && <span className="absolute inset-0 flex items-center justify-center"><span className="block w-full h-px bg-velvet-ink rotate-45" /></span>}
                </button>
              );
            })}
          </div>
        </fieldset>
      )}

      {sizes.length > 0 && (
        <fieldset>
          <legend className="text-[11px] font-bold uppercase tracking-widest text-velvet-ink mb-2.5">
            Size: <span className="font-medium normal-case tracking-normal text-velvet-muted">{size}{sizes.find((s) => s.label === size)?.range ? ` (${sizes.find((s) => s.label === size).range})` : ''}</span>
          </legend>
          <div className="flex flex-wrap gap-2.5">
            {sizes.map((s) => {
              const v = findVariant(variants, colors.length ? color : null, s.label);
              const exists = !!v;
              const active = size === s.label;
              return (
                <button
                  key={s.label}
                  type="button"
                  disabled={!exists}
                  onClick={() => onSize(s.label)}
                  aria-pressed={active}
                  title={s.range || s.label}
                  className={`min-w-11 px-4 py-2 rounded-lg border text-xs font-semibold transition-colors ${
                    active ? 'bg-velvet-purple text-white border-velvet-purple' : 'bg-white text-velvet-ink border-velvet-line hover:border-velvet-purple'
                  } ${!exists ? 'opacity-30 cursor-not-allowed' : v && !v.inStock ? 'line-through opacity-60' : ''}`}
                >
                  {s.label}
                </button>
              );
            })}
          </div>
        </fieldset>
      )}
    </div>
  );
}
