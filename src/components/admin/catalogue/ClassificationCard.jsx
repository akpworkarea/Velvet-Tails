// Classification sidebar card for AdminProductForm handling cascading animal/category selects and attributes; props: { values, petTypes, cats, subs, onPetTypeChange, onCategoryChange, onChangeField }.
import React from 'react';
import Field from '../ui/Field';
import FormSection from '../ui/FormSection';
import { inputCls } from '../ui/helpers';

export default function ClassificationCard({
  values,
  petTypes,
  cats,
  subs,
  onPetTypeChange,
  onCategoryChange,
  onChangeField,
}) {
  return (
    <FormSection title="Classification">
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-1 gap-4">
        <Field label="Animal" required>
          <select className={inputCls} value={values.petType} onChange={onPetTypeChange}>
            <option value="">Choose…</option>
            {petTypes.map((p) => (
              <option key={p._id} value={p._id}>
                {p.name}
                {p.isActive ? '' : ' (inactive)'}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Category" required>
          <select
            className={inputCls}
            value={values.category}
            onChange={onCategoryChange}
            disabled={!values.petType}
          >
            <option value="">Choose…</option>
            {cats.map((c) => (
              <option key={c._id} value={c._id}>
                {c.name}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Subcategory">
          <select
            className={inputCls}
            value={values.subcategory}
            onChange={onChangeField('subcategory')}
            disabled={!subs.length}
          >
            <option value="">None</option>
            {subs.map((c) => (
              <option key={c._id} value={c._id}>
                {c.name}
              </option>
            ))}
          </select>
        </Field>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-1 gap-4">
        <Field label="Life stage">
          <select className={inputCls} value={values.lifeStage} onChange={onChangeField('lifeStage')}>
            <option value="">Any</option>
            {['puppy', 'kitten', 'adult', 'senior'].map((x) => (
              <option key={x} value={x}>
                {x}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Material">
          <input className={inputCls} value={values.material} onChange={onChangeField('material')} />
        </Field>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Field label="Size (simple products)">
          <input className={inputCls} value={values.size} onChange={onChangeField('size')} />
        </Field>
        <Field label="Colour (simple products)">
          <input className={inputCls} value={values.color} onChange={onChangeField('color')} />
        </Field>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-1 gap-4">
        <Field label="Tags" hint="Comma separated">
          <input
            className={inputCls}
            value={values.tags}
            onChange={onChangeField('tags')}
            placeholder="gift, handmade"
          />
        </Field>
        <Field label="Badges" hint="Free labels shown on cards">
          <input
            className={inputCls}
            value={values.badges}
            onChange={onChangeField('badges')}
            placeholder="Handcrafted"
          />
        </Field>
      </div>
    </FormSection>
  );
}
