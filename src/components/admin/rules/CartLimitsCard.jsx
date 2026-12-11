// Cart limits FormSection for AdminSettings (max quantity per item, max cart lines); props: { values, onChangeField }.
import React from 'react';
import Field from '../ui/Field';
import FormSection from '../ui/FormSection';
import { inputCls } from '../ui/helpers';
import { cn } from '@/utils/cn';

export default function CartLimitsCard({ values, onChangeField }) {
  return (
    <FormSection title="Cart limits">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Field label="Max quantity per item">
          <input
            className={cn(inputCls, 'tabular-nums')}
            type="number"
            min="1"
            value={values.maxQtyPerItem}
            onChange={onChangeField('maxQtyPerItem')}
          />
        </Field>

        <Field label="Max cart lines">
          <input
            className={cn(inputCls, 'tabular-nums')}
            type="number"
            min="1"
            value={values.maxCartLines}
            onChange={onChangeField('maxCartLines')}
          />
        </Field>
      </div>
    </FormSection>
  );
}
