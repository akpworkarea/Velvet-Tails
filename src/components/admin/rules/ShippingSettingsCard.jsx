// Shipping settings FormSection for AdminSettings (thresholds, flat rate, cut-off, timezone, delivery window); props: { values, onChangeField }.
import React from 'react';
import Field from '../ui/Field';
import FormSection from '../ui/FormSection';
import { inputCls } from '../ui/helpers';
import { cn } from '@/utils/cn';

export default function ShippingSettingsCard({ values, onChangeField }) {
  return (
    <FormSection title="Shipping">
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
        <Field label="Free shipping at or above (₹)" hint="Checked after discounts">
          <input
            className={cn(inputCls, 'tabular-nums')}
            type="number"
            min="0"
            step="0.01"
            value={values.freeShippingThreshold}
            onChange={onChangeField('freeShippingThreshold')}
          />
        </Field>

        <Field label="Flat shipping rate (₹)" hint="Charged below the threshold">
          <input
            className={cn(inputCls, 'tabular-nums')}
            type="number"
            min="0"
            step="0.01"
            value={values.flatShippingRate}
            onChange={onChangeField('flatShippingRate')}
          />
        </Field>

        <Field
          label="Dispatch cut-off hour (0–23)"
          hint="Orders before this hour ship the same day"
        >
          <input
            className={cn(inputCls, 'tabular-nums')}
            type="number"
            min="0"
            max="23"
            value={values.dispatchCutoffHour}
            onChange={onChangeField('dispatchCutoffHour')}
          />
        </Field>

        <Field label="Timezone" hint="IANA name, e.g. Asia/Kolkata">
          <input className={inputCls} value={values.timezone} onChange={onChangeField('timezone')} />
        </Field>

        <Field label="Delivery days · min">
          <input
            className={cn(inputCls, 'tabular-nums')}
            type="number"
            min="0"
            value={values.deliveryDaysMin}
            onChange={onChangeField('deliveryDaysMin')}
          />
        </Field>

        <Field label="Delivery days · max">
          <input
            className={cn(inputCls, 'tabular-nums')}
            type="number"
            min="0"
            value={values.deliveryDaysMax}
            onChange={onChangeField('deliveryDaysMax')}
          />
        </Field>
      </div>
    </FormSection>
  );
}
