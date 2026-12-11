// Order Constraints FormSection for DiscountForm (minimum order value and maximum discount cap); props: { formData, onChange }.
import React from 'react';
import Field from '../ui/Field';
import FormSection from '../ui/FormSection';
import { inputCls } from '../ui/helpers';
import { cn } from '@/utils/cn';

export default function ConstraintsSection({ formData, onChange }) {
  return (
    <FormSection title="Order Constraints">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Field label="Minimum Order Value (₹)">
          <input
            type="number"
            id="minOrderValue"
            name="minOrderValue"
            step="0.01"
            min="0"
            value={formData.minOrderValue}
            onChange={onChange}
            onWheel={(e) => e.target.blur()}
            placeholder="No minimum"
            className={cn(inputCls, 'tabular-nums')}
          />
        </Field>

        <Field label="Maximum Discount Cap (₹)" hint="Useful for percentage discounts">
          <input
            type="number"
            id="maxDiscountAmount"
            name="maxDiscountAmount"
            step="0.01"
            min="0"
            value={formData.maxDiscountAmount}
            onChange={onChange}
            onWheel={(e) => e.target.blur()}
            placeholder="No cap"
            className={cn(inputCls, 'tabular-nums')}
          />
        </Field>
      </div>
    </FormSection>
  );
}
