// Discount Value FormSection for DiscountForm (type select and dynamic Percentage/Amount field); props: { formData, onChange }.
import React from 'react';
import Field from '../ui/Field';
import FormSection from '../ui/FormSection';
import { inputCls } from '../ui/helpers';
import { cn } from '@/utils/cn';

export default function ValueSection({ formData, onChange }) {
  const isPct = formData.type === 'percentage';

  return (
    <FormSection title="Discount Value">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Field label="Type" required>
          <select
            id="type"
            name="type"
            required
            value={formData.type}
            onChange={onChange}
            className={inputCls}
          >
            <option value="percentage">Percentage</option>
            <option value="fixed">Fixed Amount</option>
          </select>
        </Field>

        <Field
          label={isPct ? 'Percentage (%)' : 'Amount (₹)'}
          required
          hint={isPct ? 'Enter value between 0-100' : 'Enter amount in rupees'}
        >
          <input
            type="number"
            id="value"
            name="value"
            required
            step={isPct ? '1' : '0.01'}
            min="0"
            max={isPct ? '100' : undefined}
            value={formData.value}
            onChange={onChange}
            onWheel={(e) => e.target.blur()}
            className={cn(inputCls, 'tabular-nums')}
          />
        </Field>
      </div>
    </FormSection>
  );
}
