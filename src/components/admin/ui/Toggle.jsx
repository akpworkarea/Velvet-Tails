// 44x26px switch toggle with role="switch" and aria-checked; props: { checked, onChange, label, disabled = false, className = '' }.
import React from 'react';
import { cn } from '@/utils/cn';

export default function Toggle({ checked, onChange, label, disabled = false, className = '' }) {
  return (
    <label
      className={cn(
        'inline-flex items-center gap-2.5 min-h-console-touch md:min-h-0 cursor-pointer select-none',
        disabled && 'opacity-50 cursor-not-allowed',
        className
      )}
    >
      <button
        type="button"
        role="switch"
        aria-checked={!!checked}
        disabled={disabled}
        onClick={() => onChange?.(!checked)}
        className={cn(
          'relative inline-flex shrink-0 w-[44px] h-[26px] items-center rounded-full border border-velvet-plum transition-colors duration-fast focus-visible:outline-none focus-visible:border-velvet-purple focus-visible:ring-2 focus-visible:ring-velvet-purple/20',
          checked ? 'bg-velvet-purple' : 'bg-velvet-lavender-deep'
        )}
      >
        <span
          aria-hidden="true"
          className={cn(
            'pointer-events-none inline-block w-5 h-5 rounded-full bg-white border border-velvet-plum transition-transform duration-fast motion-reduce:transition-none',
            checked ? 'translate-x-[21px]' : 'translate-x-[2px]'
          )}
        />
      </button>
      {label && <span className="text-[13px] font-semibold text-velvet-ink">{label}</span>}
    </label>
  );
}
