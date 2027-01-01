// Pricing and stock card for AdminProductForm with tabular-nums currency and inventory inputs; props: { values, onChangeField, hasVariants }.
import React from 'react';
import Field from '../ui/Field';
import FormSection from '../ui/FormSection';
import { inputCls } from '../ui/helpers';
import { cn } from '@/utils/cn';

export default function PricingCard({ values, onChangeField, hasVariants }) {
  return (
    <FormSection title="Pricing & stock">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Field label="Price (₹)" required>
          <input
            className={cn(inputCls, 'tabular-nums')}
            type="number"
            min="0"
            step="0.01"
            value={values.price}
            onChange={onChangeField('price')}
          />
        </Field>
        <Field label="MRP / original price (₹)" hint="Shown struck through">
          <input
            className={cn(inputCls, 'tabular-nums')}
            type="number"
            min="0"
            step="0.01"
            value={values.originalPrice}
            onChange={onChangeField('originalPrice')}
          />
        </Field>
        <Field label="Stock" hint={hasVariants ? 'Total of all active variants. Change it in Variants below.' : undefined}>
          <input
            className={cn(inputCls, 'tabular-nums')}
            type="number"
            min="0"
            step="1"
            value={values.inventory}
            onChange={onChangeField('inventory')}
            disabled={hasVariants}
          />
        </Field>
      </div>
    </FormSection>
  );
}
