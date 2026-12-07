// Shipping dimensions and related product IDs card for AdminProductForm; props: { dims, related, onChangeDim, onChangeRelated }.
import React from 'react';
import Field from '../ui/Field';
import FormSection from '../ui/FormSection';
import { inputCls } from '../ui/helpers';
import { cn } from '@/utils/cn';

const DIM_FIELDS = [
  ['length', 'Length (cm)'],
  ['breadth', 'Breadth (cm)'],
  ['height', 'Height (cm)'],
  ['weight', 'Weight (kg)'],
];

export default function ShippingCard({ dims, related, onChangeDim, onChangeRelated }) {
  return (
    <FormSection title="Shipping dimensions & related">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {DIM_FIELDS.map(([k, l]) => (
          <Field key={k} label={l}>
            <input
              className={cn(inputCls, 'tabular-nums')}
              type="number"
              min="0"
              step="0.01"
              value={dims[k]}
              onChange={onChangeDim(k)}
            />
          </Field>
        ))}
      </div>

      <Field
        label="Related product IDs"
        hint="Comma separated, max 12 (shown under “Complete the look”)"
      >
        <input className={inputCls} value={related} onChange={onChangeRelated} />
      </Field>
    </FormSection>
  );
}
