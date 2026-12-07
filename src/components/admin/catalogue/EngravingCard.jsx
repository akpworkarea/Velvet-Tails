// Engraving and personalisation card for AdminProductForm; props: { pers, onToggleEnabled, onChangeNested, onToggleRequired }.
import React from 'react';
import Field from '../ui/Field';
import Toggle from '../ui/Toggle';
import FormSection from '../ui/FormSection';
import { inputCls } from '../ui/helpers';
import { cn } from '@/utils/cn';

export default function EngravingCard({
  pers,
  onToggleEnabled,
  onChangeNested,
  onToggleRequired,
}) {
  return (
    <FormSection
      title="Engraving / personalisation"
      right={<Toggle checked={pers.enabled} onChange={onToggleEnabled} label="Enabled" />}
    >
      {pers.enabled ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
          <Field label="Label">
            <input className={inputCls} value={pers.label} onChange={onChangeNested('label')} />
          </Field>
          <Field label="Max lines (1–6)">
            <input
              className={cn(inputCls, 'tabular-nums')}
              type="number"
              min="1"
              max="6"
              value={pers.maxLines}
              onChange={onChangeNested('maxLines')}
            />
          </Field>
          <Field label="Chars / line (1–60)">
            <input
              className={cn(inputCls, 'tabular-nums')}
              type="number"
              min="1"
              max="60"
              value={pers.maxCharsPerLine}
              onChange={onChangeNested('maxCharsPerLine')}
            />
          </Field>
          <Field label="Fee per unit (₹)" hint="0 = included">
            <input
              className={cn(inputCls, 'tabular-nums')}
              type="number"
              min="0"
              step="0.01"
              value={pers.fee}
              onChange={onChangeNested('fee')}
            />
          </Field>
          <Field label="Instructions" className="sm:col-span-2 md:col-span-3">
            <input
              className={inputCls}
              value={pers.instructions}
              onChange={onChangeNested('instructions')}
            />
          </Field>
          <div className="flex items-end pb-1 md:pb-2">
            <Toggle checked={pers.required} onChange={onToggleRequired} label="Required" />
          </div>
        </div>
      ) : (
        <p className="text-xs text-velvet-muted">
          Enable personalisation to allow custom engraving text and fees per unit.
        </p>
      )}
    </FormSection>
  );
}
