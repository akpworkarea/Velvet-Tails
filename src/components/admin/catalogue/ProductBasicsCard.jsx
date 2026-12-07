// Basics card for AdminProductForm handling title, brand line, short description, and full description; props: { values, onChangeField }.
import React from 'react';
import Field from '../ui/Field';
import FormSection from '../ui/FormSection';
import { inputCls } from '../ui/helpers';

export default function ProductBasicsCard({ values, onChangeField }) {
  return (
    <FormSection title="Basics">
      <Field label="Title" required>
        <input
          className={inputCls}
          value={values.title}
          onChange={onChangeField('title')}
          maxLength={150}
        />
      </Field>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Field label="Brand line" hint="Small caps line above the title">
          <input
            className={inputCls}
            value={values.brandLine}
            onChange={onChangeField('brandLine')}
            maxLength={80}
            placeholder="THE VELVET TAILS ATELIER"
          />
        </Field>
        <Field label="Short description" hint={`${values.shortDescription.length}/300`}>
          <input
            className={inputCls}
            value={values.shortDescription}
            onChange={onChangeField('shortDescription')}
            maxLength={300}
          />
        </Field>
      </div>

      <Field label="Description" required hint={`${values.description.length}/2000`}>
        <textarea
          className={inputCls}
          rows={5}
          maxLength={2000}
          value={values.description}
          onChange={onChangeField('description')}
        />
      </Field>
    </FormSection>
  );
}
