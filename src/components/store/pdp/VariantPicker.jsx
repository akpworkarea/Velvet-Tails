// Colour swatch and size pill variant picker preserving findVariant logic; props: { product, color, size, onColor, onSize }.
import React from 'react';
import { findVariant } from '@/utils/variants';
import OptionSwatch from '../ui/OptionSwatch';
import OptionPill from '../ui/OptionPill';

export default function VariantPicker({ product, color, size, onColor, onSize }) {
  const { variants = [], options = {} } = product;
  const colors = options.colors || [];
  const sizes = options.sizes || [];

  return (
    <div className="space-y-5">
      {colors.length > 0 && (
        <fieldset>
          <legend className="text-xs font-extrabold uppercase tracking-wider text-velvet-plum mb-2.5">
            Colour:{' '}
            <span className="font-semibold normal-case tracking-normal text-velvet-muted">
              {color}
            </span>
          </legend>
          <div className="flex flex-wrap gap-3">
            {colors.map((c) => {
              const colorVariants = variants.filter((v) => v.color?.name === c.name);
              const anyStock = colorVariants.some((v) => v.inStock);
              const active = color === c.name;
              return (
                <OptionSwatch
                  key={c.name}
                  label={c.name}
                  hex={c.hex}
                  selected={active}
                  soldOut={!anyStock}
                  onClick={() => onColor(c.name)}
                />
              );
            })}
          </div>
        </fieldset>
      )}

      {sizes.length > 0 && (
        <fieldset>
          <legend className="text-xs font-extrabold uppercase tracking-wider text-velvet-plum mb-2.5">
            Size:{' '}
            <span className="font-semibold normal-case tracking-normal text-velvet-muted">
              {size}
              {sizes.find((s) => s.label === size)?.range
                ? ` (${sizes.find((s) => s.label === size).range})`
                : ''}
            </span>
          </legend>
          <div className="flex flex-wrap gap-2.5">
            {sizes.map((s) => {
              const v = findVariant(variants, colors.length ? color : null, s.label);
              const exists = !!v;
              const active = size === s.label;
              return (
                <OptionPill
                  key={s.label}
                  label={s.label}
                  selected={active}
                  disabled={!exists}
                  soldOut={exists && !v.inStock}
                  title={s.range || s.label}
                  onClick={() => onSize(s.label)}
                />
              );
            })}
          </div>
        </fieldset>
      )}
    </div>
  );
}
