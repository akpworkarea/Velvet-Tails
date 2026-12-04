// Form field wrapper with label, required star, control slot, hint, and accessible plum error indicator; props: { label, hint, error, required = false, children, className = '' }.
import React from 'react';
import { cn } from '@/utils/cn';

function renderLabelText(label, required) {
  if (typeof label !== 'string') {
    return (
      <>
        {label}
        {required && (
          <span className="text-velvet-purple ml-0.5" aria-hidden="true">
            *
          </span>
        )}
      </>
    );
  }
  const hasStar = label.endsWith('*');
  const text = hasStar ? label.slice(0, -1).trimEnd() : label;
  return (
    <>
      {text}
      {(hasStar || required) && (
        <span className="text-velvet-purple ml-0.5" aria-hidden="true">
          *
        </span>
      )}
    </>
  );
}

export default function Field({ label, hint, error, required = false, children, className = '' }) {
  return (
    <label className={cn('block', className)}>
      <span className="block text-[12.5px] font-extrabold text-velvet-plum mb-1.5">
        {renderLabelText(label, required)}
      </span>
      <span
        className={cn(
          'block',
          error &&
            '[&_input]:!border-2 [&_input]:!border-velvet-plum [&_input]:!bg-velvet-lavender [&_select]:!border-2 [&_select]:!border-velvet-plum [&_select]:!bg-velvet-lavender [&_textarea]:!border-2 [&_textarea]:!border-velvet-plum [&_textarea]:!bg-velvet-lavender'
        )}
      >
        {children}
      </span>
      {hint && !error && <span className="block text-xs text-velvet-muted mt-1.5">{hint}</span>}
      {error && (
        <span role="alert" className="mt-1.5 flex items-center gap-1.5 text-xs font-bold text-velvet-plum">
          <span
            aria-hidden="true"
            className="w-4 h-4 rounded-full bg-velvet-golden border border-velvet-plum text-velvet-plum text-[10px] font-extrabold inline-flex items-center justify-center shrink-0 leading-none"
          >
            !
          </span>
          <span>{error}</span>
        </span>
      )}
    </label>
  );
}
