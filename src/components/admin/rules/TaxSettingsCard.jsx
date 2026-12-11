// Tax Settings FormSection for TaxConfig (Tax Inclusive Pricing and Active native checkbox switches); props: { formData, onChange }.
import React from 'react';
import FormSection from '../ui/FormSection';
import ToggleRow from '../ui/ToggleRow';

export default function TaxSettingsCard({ formData, onChange }) {
  return (
    <FormSection title="Tax Settings" bodyClassName="space-y-0">
      <ToggleRow
        id="inclusive"
        name="inclusive"
        checked={formData.inclusive}
        onChange={onChange}
        label="Tax Inclusive Pricing"
        description="Product prices already include tax (tax is extracted from the price)"
        className="pt-1"
      />

      <ToggleRow
        id="isActive"
        name="isActive"
        checked={formData.isActive}
        onChange={onChange}
        label="Active"
        description="Enable tax calculation for orders"
        className="pb-1"
      />
    </FormSection>
  );
}
