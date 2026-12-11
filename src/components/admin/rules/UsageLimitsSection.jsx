// Usage Limits FormSection for DiscountForm (maximum uses and first-time customers checkbox switch); props: { formData, onChange }.
import React from 'react';
import Field from '../ui/Field';
import FormSection from '../ui/FormSection';
import ToggleRow from '../ui/ToggleRow';
import { inputCls } from '../ui/helpers';
import { cn } from '@/utils/cn';

export default function UsageLimitsSection({ formData, onChange }) {
  return (
    <FormSection title="Usage Limits">
      <Field label="Maximum Uses">
        <input
          type="number"
          id="usageLimit"
          name="usageLimit"
          min="1"
          value={formData.usageLimit}
          onChange={onChange}
          onWheel={(e) => e.target.blur()}
          placeholder="Leave empty for unlimited"
          className={cn(inputCls, 'tabular-nums')}
        />
      </Field>

      <ToggleRow
        id="firstTimeOnly"
        name="firstTimeOnly"
        checked={formData.firstTimeOnly}
        onChange={onChange}
        label="First-time customers only"
        description="This discount will only work for users with no previous completed orders"
        className="border-t border-velvet-line pb-1"
      />
    </FormSection>
  );
}
