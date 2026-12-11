// Native checkbox styled as a 44x26px Plum Console switch row with label, optional description, and consecutive 1px dividers; props: { id, name, checked, onChange, label, description, disabled = false, className = '' }.
import React, { useId } from 'react';
import { cn } from '@/utils/cn';

export default function ToggleRow({
  id,
  name,
  checked,
  onChange,
  label,
  description,
  disabled = false,
  className = '',
}) {
  const autoId = useId();
  const inputId = id || autoId;

  return (
    <div
      className={cn(
        'py-3.5 [&+&]:border-t [&+&]:border-velvet-line',
        disabled && 'opacity-50',
        className
      )}
    >
      <label
        htmlFor={inputId}
        className={cn(
          'flex items-start gap-3.5 min-h-console-touch md:min-h-0 select-none',
          disabled ? 'cursor-not-allowed' : 'cursor-pointer'
        )}
      >
        <span className="relative inline-flex items-center shrink-0 mt-0.5">
          <input
            id={inputId}
            name={name}
            type="checkbox"
            checked={!!checked}
            onChange={onChange}
            disabled={disabled}
            className="sr-only peer"
          />
          <span
            aria-hidden="true"
            className="w-[44px] h-[26px] rounded-full border border-velvet-plum bg-velvet-lavender-deep peer-checked:bg-velvet-purple peer-focus-visible:ring-2 peer-focus-visible:ring-velvet-purple/25 peer-focus-visible:border-velvet-purple transition-colors duration-fast motion-reduce:transition-none"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute left-[2px] w-5 h-5 rounded-full bg-white border border-velvet-plum transition-transform duration-fast motion-reduce:transition-none peer-checked:translate-x-[19px]"
          />
        </span>

        <span className="min-w-0 flex-1">
          <span className="block text-[13.5px] font-bold text-velvet-ink leading-snug">
            {label}
          </span>
          {description && (
            <span className="block text-[12.5px] text-velvet-muted mt-0.5 leading-snug">
              {description}
            </span>
          )}
        </span>
      </label>
    </div>
  );
}
