// Custom plum-outlined checkbox row for catalog filters; props: { label, count, checked, onChange }.
import React from 'react';
import { Check } from 'lucide-react';
import { cn } from '@/utils/cn';

export default function CheckRow({ label, count, checked, onChange }) {
  return (
    <label className="flex items-center gap-3 cursor-pointer group py-1.5 min-h-[44px] lg:min-h-[36px] select-none">
      <input
        type="checkbox"
        checked={!!checked}
        onChange={onChange}
        className="sr-only peer"
      />
      <span
        aria-hidden="true"
        className={cn(
          'w-6 h-6 shrink-0 rounded-lg border-3 border-velvet-plum flex items-center justify-center transition-colors duration-fast',
          'peer-focus-visible:ring-[3px] peer-focus-visible:ring-velvet-golden peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-velvet-plum',
          checked
            ? 'bg-velvet-purple text-white'
            : 'bg-white text-transparent group-hover:bg-velvet-lavender'
        )}
      >
        <Check className="w-3.5 h-3.5" strokeWidth={3} />
      </span>
      <span className="text-sm font-semibold text-velvet-ink group-hover:text-velvet-purple transition-colors capitalize leading-snug">
        {label}
      </span>
      {count != null && (
        <span className="ml-auto text-xs font-bold text-velvet-muted">({count})</span>
      )}
    </label>
  );
}
