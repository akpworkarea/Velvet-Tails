// Single summary definition row for totals breakdown; props: { label, value, tone = 'normal', className = '' }.
import React from 'react';
import { cn } from '@/utils/cn';

export default function SummaryRow({ label, value, tone = 'normal', className = '' }) {
  return (
    <div className={cn('flex items-center justify-between gap-4 text-sm font-body', className)}>
      <dt
        className={cn(
          tone === 'discount' ? 'font-bold text-velvet-plum' : 'font-medium text-velvet-muted'
        )}
      >
        {label}
      </dt>
      <dd className="text-right shrink-0">
        {tone === 'free' ? (
          <span className="inline-flex items-center px-3 py-0.5 rounded-full bg-velvet-golden border-2 border-velvet-plum text-velvet-plum font-body font-extrabold text-xs uppercase tracking-wider">
            {value || 'Free'}
          </span>
        ) : tone === 'discount' ? (
          <span className="font-bold text-velvet-plum tabular-nums">−{value}</span>
        ) : tone === 'muted' ? (
          <span className="text-xs font-semibold text-velvet-muted">{value}</span>
        ) : (
          <span className="font-bold text-velvet-ink tabular-nums">{value}</span>
        )}
      </dd>
    </div>
  );
}
