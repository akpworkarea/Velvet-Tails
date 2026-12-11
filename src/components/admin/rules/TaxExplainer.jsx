// How Tax Works explainer FormSection with Exclusive/Inclusive tiles and dashed lavender worked example; props: none.
import React from 'react';
import FormSection from '../ui/FormSection';

export default function TaxExplainer() {
  return (
    <FormSection title="How Tax Works">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="bg-white border border-velvet-lavender-deep rounded-console-md p-3.5">
          <p className="font-extrabold text-[13px] text-velvet-plum mb-1">Tax Exclusive</p>
          <p className="text-xs text-velvet-muted leading-relaxed">
            Tax is added on top of product prices at checkout
          </p>
        </div>

        <div className="bg-white border border-velvet-lavender-deep rounded-console-md p-3.5">
          <p className="font-extrabold text-[13px] text-velvet-plum mb-1">Tax Inclusive</p>
          <p className="text-xs text-velvet-muted leading-relaxed">
            Product prices already include tax (tax is calculated backwards)
          </p>
        </div>
      </div>

      <div className="bg-velvet-lavender border border-dashed border-velvet-lavender-deep rounded-console-md p-3.5 text-xs text-velvet-plum space-y-1">
        <p className="font-bold">Example: ₹100 product with 18% tax</p>
        <p>Exclusive: Customer pays ₹118 (₹100 + ₹18 tax)</p>
        <p>Inclusive: Customer pays ₹100 (includes ₹15.25 tax)</p>
      </div>
    </FormSection>
  );
}
