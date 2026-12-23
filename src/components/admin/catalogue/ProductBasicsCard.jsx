// Basics card for AdminProductForm handling title, product code, brand line, short description, and full description; props: { values, onChangeField, editing, savedCode }.
import React, { useState } from 'react';
import { Check, Copy, Lock } from 'lucide-react';
import Field from '../ui/Field';
import FormSection from '../ui/FormSection';
import { inputCls } from '../ui/helpers';

function CodeField({ values, onChangeField, editing, savedCode }) {
  const [copied, setCopied] = useState(false);
  if (editing) {
    const copy = async () => {
      try {
        await navigator.clipboard.writeText(savedCode);
        setCopied(true);
        setTimeout(() => setCopied(false), 1500);
      } catch { /* clipboard not available: the code is still selectable */ }
    };
    return (
      <Field label="Product code" hint="Set when the product was created and can't be changed. Use it in bulk import files.">
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Lock className="w-3.5 h-3.5 absolute left-3.5 top-1/2 -translate-y-1/2 text-velvet-muted pointer-events-none" aria-hidden="true" />
            <input className={`${inputCls} !pl-9 font-mono font-bold`} value={savedCode || 'No code yet'} readOnly disabled />
          </div>
          {savedCode && (
            <button
              type="button"
              onClick={copy}
              aria-label="Copy product code"
              className="min-h-console-touch md:min-h-console-control px-3.5 rounded-console border border-velvet-line bg-white text-velvet-purple font-extrabold text-xs inline-flex items-center gap-1.5 hover:bg-velvet-lavender focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-velvet-purple/20"
            >
              {copied ? <Check className="w-3.5 h-3.5" aria-hidden="true" /> : <Copy className="w-3.5 h-3.5" aria-hidden="true" />}
              {copied ? 'Copied' : 'Copy'}
            </button>
          )}
        </div>
      </Field>
    );
  }
  return (
    <Field
      label="Product code (optional)"
      hint="Leave blank and one is made for you (like VT-0001). Or type your own, such as COL-001. It can't be changed after you create the product."
    >
      <input
        className={`${inputCls} font-mono uppercase`}
        value={values.productCode}
        onChange={onChangeField('productCode')}
        maxLength={30}
        placeholder="Auto-generated if empty"
        autoCapitalize="characters"
        spellCheck={false}
      />
    </Field>
  );
}

export default function ProductBasicsCard({ values, onChangeField, editing = false, savedCode = '' }) {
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

      <CodeField values={values} onChangeField={onChangeField} editing={editing} savedCode={savedCode} />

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
