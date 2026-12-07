// Key-value summary row for order console detail cards; props: { label, value, mono = false, className = '' }.
import React from 'react';
import { cn } from '@/utils/cn';

export default function KeyValueRow({ label, value, mono = false, className = '' }) {
  return (
    <div className={cn('flex items-baseline justify-between gap-4 py-2 text-[13px]', className)}>
      <dt className="text-velvet-muted shrink-0">{label}</dt>
      <dd
        className={cn(
          'text-velvet-ink text-right break-words min-w-0',
          mono ? 'font-mono font-semibold text-xs' : 'font-semibold'
        )}
      >
        {value ?? '—'}
      </dd>
    </div>
  );
}
