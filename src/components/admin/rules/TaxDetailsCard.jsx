// Tax Details FormSection for TaxConfig (Tax Name, Tax Rate %, Description); props: { formData, onChange }.
import React from 'react';
import Field from '../ui/Field';
import FormSection from '../ui/FormSection';
import { inputCls } from '../ui/helpers';
import { cn } from '@/utils/cn';

export default function TaxDetailsCard({ formData, onChange }) {
  return (
    <FormSection title="Tax Details">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Field label="Tax Name" required>
          <input
            type="text"
            id="name"
            name="name"
            required
            value={formData.name}
            onChange={onChange}
            placeholder="e.g., GST, VAT, Sales Tax"
            className={inputCls}
          />
        </Field>

        <Field label="Tax Rate (%)" required hint="Enter percentage (0-100)">
          <input
            type="number"
            id="rate"
            name="rate"
            required
            step="0.01"
            min="0"
            max="100"
            value={formData.rate}
            onChange={onChange}
            onWheel={(e) => e.target.blur()}
            placeholder="e.g., 18"
            className={cn(inputCls, 'tabular-nums')}
          />
        </Field>
      </div>

      <Field label="Description">
        <textarea
          id="description"
          name="description"
          rows={2}
          value={formData.description}
          onChange={onChange}
          placeholder="Additional information about the tax"
          className={inputCls}
        />
      </Field>
    </FormSection>
  );
}
