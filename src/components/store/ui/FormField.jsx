// src/components/store/ui/FormField.jsx
// Labelled input used by auth + checkout. 16px text on phones (prevents iOS zoom-on-focus),
// real label/for linkage, inline error + hint, optional show/hide for passwords.
import React, { useId, useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

export default function FormField({
  label,
  icon,
  type = 'text',
  error,
  hint,
  required = false,
  revealable = false,
  className = '',
  id: idProp,
  ...inputProps
}) {
  const autoId = useId();
  const id = idProp || autoId;
  const [shown, setShown] = useState(false);
  const Icon = icon;
  const isPassword = type === 'password';
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined;

  return (
    <div className={className}>
      <label htmlFor={id} className="block text-xs font-semibold text-velvet-ink mb-1.5">
        {label}
        {required && (
          <span className="text-velvet-purple" aria-hidden="true">
            {' '}
            *
          </span>
        )}
      </label>

      <div className="relative">
        {Icon && (
          <Icon className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-velvet-muted pointer-events-none" />
        )}
        <input
          id={id}
          type={isPassword && revealable && shown ? 'text' : type}
          required={required}
          aria-invalid={error ? 'true' : undefined}
          aria-describedby={describedBy}
          className={`w-full ${Icon ? 'pl-10' : 'pl-3.5'} ${
            isPassword && revealable ? 'pr-12' : 'pr-3.5'
          } py-3 sm:py-2.5 text-base sm:text-sm bg-white text-velvet-ink placeholder:text-velvet-muted/60 border rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-velvet-purple/20 focus:border-velvet-purple ${
            error ? 'border-red-300' : 'border-velvet-line'
          }`}
          {...inputProps}
        />
        {isPassword && revealable && (
          <button
            type="button"
            onClick={() => setShown((s) => !s)}
            aria-label={shown ? 'Hide password' : 'Show password'}
            aria-pressed={shown}
            className="absolute right-1 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center rounded-lg text-velvet-muted hover:text-velvet-purple"
          >
            {shown ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        )}
      </div>

      {error ? (
        <p id={`${id}-error`} role="alert" className="mt-1 text-[11px] text-red-600">
          {error}
        </p>
      ) : (
        hint && (
          <p id={`${id}-hint`} className="mt-1 text-[11px] text-velvet-muted">
            {hint}
          </p>
        )
      )}
    </div>
  );
}
