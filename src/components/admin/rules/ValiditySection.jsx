// Validity Period FormSection for DiscountForm (start and end datetime-local inputs); props: { formData, onChange }.
import React from 'react';
import Field from '../ui/Field';
import FormSection from '../ui/FormSection';
import { inputCls } from '../ui/helpers';

export default function ValiditySection({ formData, onChange }) {
  return (
    <FormSection title="Validity Period">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Field label="Start Date & Time">
          <input
            type="datetime-local"
            id="startsAt"
            name="startsAt"
            value={formData.startsAt}
            onChange={onChange}
            className={inputCls}
          />
        </Field>

        <Field label="End Date & Time">
          <input
            type="datetime-local"
            id="endsAt"
            name="endsAt"
            value={formData.endsAt}
            onChange={onChange}
            className={inputCls}
          />
        </Field>
      </div>
    </FormSection>
  );
}
