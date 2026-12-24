// Newsletter FormSection for AdminSettings; props: { values, onChangeField }.
import React from 'react';
import Field from '../ui/Field';
import FormSection from '../ui/FormSection';
import { inputCls } from '../ui/helpers';
import { cn } from '@/utils/cn';

export default function NewsletterSettingsCard({ values, onChangeField }) {
  return (
    <FormSection title="Newsletter">
      <div className="max-w-xs">
        <Field label="Daily newsletter limit" hint="Emails per 24 hours. 0 pauses sending.">
          <input
            className={cn(inputCls, 'tabular-nums')}
            type="number"
            min="0"
            step="1"
            required
            value={values.newsletterDailyLimit}
            onChange={onChangeField('newsletterDailyLimit')}
          />
        </Field>
      </div>
      {Number(values.newsletterDailyLimit) > 500 && (
        <p className="mt-2 text-xs font-bold text-amber-800">
          A free Gmail account allows about 500 a day. Go higher only if your mail account supports it.
        </p>
      )}
    </FormSection>
  );
}
