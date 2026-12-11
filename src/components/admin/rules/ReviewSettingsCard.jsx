// Reviews and popular search FormSection for AdminSettings keeping kit Toggle switches and pinned searches field; props: { values, onToggle, onChangeField }.
import React from 'react';
import Field from '../ui/Field';
import Toggle from '../ui/Toggle';
import FormSection from '../ui/FormSection';
import { inputCls } from '../ui/helpers';

export default function ReviewSettingsCard({ values, onToggle, onChangeField }) {
  return (
    <FormSection title="Reviews & search">
      <div className="divide-y divide-velvet-line">
        <div className="py-3 first:pt-1">
          <Toggle
            checked={values.reviewsRequirePurchase}
            onChange={(v) => onToggle('reviewsRequirePurchase', v)}
            label="Only buyers with a delivered order can review"
            className="w-full"
          />
        </div>
        <div className="py-3 last:pb-1">
          <Toggle
            checked={values.reviewsAutoApprove}
            onChange={(v) => onToggle('reviewsAutoApprove', v)}
            label="Publish reviews automatically (off = moderate every review)"
            className="w-full"
          />
        </div>
      </div>

      <Field label="Pinned popular searches" hint="Comma separated, up to 12">
        <input
          className={inputCls}
          value={values.popularSearches}
          onChange={onChangeField('popularSearches')}
          placeholder="velvet collar, cat bed, engraved tag"
        />
      </Field>
    </FormSection>
  );
}
