// Visibility toggles card for AdminProductForm controlling Active, Featured, and Bestseller flags; props: { isActive, isFeatured, isBestseller, onToggle }.
import React from 'react';
import Toggle from '../ui/Toggle';
import FormSection from '../ui/FormSection';

export default function VisibilityCard({ isActive, isFeatured, isBestseller, onToggle }) {
  return (
    <FormSection title="Visibility" bodyClassName="space-y-1 md:space-y-3">
      <Toggle
        checked={isActive}
        onChange={(v) => onToggle('isActive', v)}
        label="Active (visible in store)"
        className="w-full"
      />
      <Toggle
        checked={isFeatured}
        onChange={(v) => onToggle('isFeatured', v)}
        label="Featured"
        className="w-full"
      />
      <Toggle
        checked={isBestseller}
        onChange={(v) => onToggle('isBestseller', v)}
        label="Bestseller"
        className="w-full"
      />
    </FormSection>
  );
}
