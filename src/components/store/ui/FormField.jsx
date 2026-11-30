// Labelled Tag Shop input for auth, account, and checkout forms; props: { label, icon, type = 'text', error, hint, required = false, revealable = false, className = '', id, ...inputProps }.
import React, { useId, useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { cn } from '@/utils/cn';
import { recipes } from '@/theme/recipes';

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
  const isTextarea = type === 'textarea';
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined;

  const fieldCls = cn(
    'w-full font-body text-base text-velvet-ink placeholder:text-velvet-muted/70 border-3 border-velvet-plum transition-colors duration-fast',
    'focus:outline-none focus:ring-[3px] focus:ring-velvet-golden focus:ring-offset-2 focus:ring-offset-velvet-plum',
    'disabled:bg-velvet-lavender/50 disabled:text-velvet-muted disabled:cursor-not-allowed',
    isTextarea ? 'rounded-3xl py-3 px-5 min-h-[104px]' : 'h-[54px] rounded-full',
    !isTextarea && (Icon ? 'pl-[50px]' : 'pl-5'),
    !isTextarea && (isPassword && revealable ? 'pr-[60px]' : 'pr-5'),
    error ? 'bg-velvet-lavender border-dashed' : 'bg-white border-solid'
  );

  return (
    <div className={className}>
      <label
        htmlFor={id}
        className="block font-body text-xs font-extrabold uppercase tracking-[0.1em] text-velvet-plum mb-1.5"
      >
        {label}
        {required && (
          <span className="text-velvet-purple" aria-hidden="true">
            {' '}
            *
          </span>
        )}
      </label>

      <div className="relative">
        {Icon && !isTextarea && (
          <Icon
            aria-hidden="true"
            className="w-5 h-5 absolute left-[18px] top-1/2 -translate-y-1/2 text-velvet-muted pointer-events-none"
          />
        )}
        {isTextarea ? (
          <textarea
            id={id}
            required={required}
            aria-invalid={error ? 'true' : undefined}
            aria-describedby={describedBy}
            className={fieldCls}
            {...inputProps}
          />
        ) : (
          <input
            id={id}
            type={isPassword && revealable && shown ? 'text' : type}
            required={required}
            aria-invalid={error ? 'true' : undefined}
            aria-describedby={describedBy}
            className={fieldCls}
            {...inputProps}
          />
        )}
        {isPassword && revealable && (
          <button
            type="button"
            onClick={() => setShown((s) => !s)}
            aria-label={shown ? 'Hide password' : 'Show password'}
            aria-pressed={shown}
            className={cn(
              'absolute right-[5px] top-1/2 -translate-y-1/2 w-11 h-11 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full transition-colors duration-fast',
              shown
                ? 'bg-velvet-lavender-deep text-velvet-purple'
                : 'text-velvet-muted hover:bg-velvet-lavender hover:text-velvet-plum',
              recipes.focusRing
            )}
          >
            {shown ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
          </button>
        )}
      </div>

      {error ? (
        <p id={`${id}-error`} role="alert" className="mt-1.5 flex items-center gap-2 text-[13px] font-bold text-velvet-plum">
          <span
            aria-hidden="true"
            className="w-5 h-5 rounded-full bg-velvet-golden border-2 border-velvet-plum text-velvet-plum text-xs font-extrabold inline-flex items-center justify-center shrink-0"
          >
            !
          </span>
          <span>{error}</span>
        </p>
      ) : (
        hint && (
          <p id={`${id}-hint`} className="mt-1.5 text-[13px] text-velvet-muted">
            {hint}
          </p>
        )
      )}
    </div>
  );
}
