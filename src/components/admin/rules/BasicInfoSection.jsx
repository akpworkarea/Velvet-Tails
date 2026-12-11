// Basic Information FormSection for DiscountForm (code, description, active checkbox switch); props: { formData, onChange }.
import React from 'react';
import Field from '../ui/Field';
import FormSection from '../ui/FormSection';
import ToggleRow from '../ui/ToggleRow';
import { inputCls } from '../ui/helpers';
import { cn } from '@/utils/cn';

export default function BasicInfoSection({ formData, onChange }) {
  return (
    <FormSection title="Basic Information">
      <Field label="Discount Code" required hint="Will be converted to uppercase">
        <input
          type="text"
          id="code"
          name="code"
          required
          value={formData.code}
          onChange={onChange}
          placeholder="e.g., WELCOME10"
          className={cn(inputCls, 'uppercase font-mono tracking-[0.04em]')}
        />
      </Field>

      <Field label="Description">
        <textarea
          id="description"
          name="description"
          rows={2}
          value={formData.description}
          onChange={onChange}
          placeholder="e.g., New year sale - 20% off"
          className={inputCls}
        />
      </Field>

      <ToggleRow
        id="active"
        name="active"
        checked={formData.active}
        onChange={onChange}
        label="Active"
        className="border-t border-velvet-line pb-1"
      />
    </FormSection>
  );
}
