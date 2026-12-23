// Shipping dimensions and related products card for AdminProductForm; props: { dims, related (ids), relatedKnown, productId, onChangeDim, onChangeRelated(ids) }.
import React from 'react';
import Field from '../ui/Field';
import FormSection from '../ui/FormSection';
import ProductPicker from '../ui/ProductPicker';
import { inputCls } from '../ui/helpers';
import { cn } from '@/utils/cn';

const DIM_FIELDS = [
  ['length', 'Length (cm)'],
  ['breadth', 'Breadth (cm)'],
  ['height', 'Height (cm)'],
  ['weight', 'Weight (kg)'],
];

export default function ShippingCard({ dims, related, relatedKnown, productId, onChangeDim, onChangeRelated }) {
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

      <ProductPicker
        label="Related products"
        ids={related}
        known={relatedKnown}
        excludeId={productId}
        max={12}
        onChange={onChangeRelated}
        hint="Shown under “Complete the look”, in this order. Search by name or product code; inactive products can be linked but customers won't see them."
      />
    </FormSection>
  );
}
