// Dashboard revenue metric card with uppercase label, tabular Fredoka value, and sub-line; props: { label, value, sub, icon: Icon, className = '' }.
import React from 'react';
import Card from './Card';
import { cn } from '@/utils/cn';

export default function StatTile({ label, value, sub, icon: Icon, className = '' }) {
  return (
    <Card className={cn('p-5 flex items-start gap-4', className)}>
      {Icon && (
        <span
          aria-hidden="true"
          className="w-11 h-11 rounded-console bg-velvet-lavender border border-velvet-line text-velvet-purple flex items-center justify-center shrink-0"
        >
          <Icon className="w-5 h-5" />
        </span>
      )}
      <div className="min-w-0">
        <p className="text-[11px] font-extrabold uppercase tracking-wider text-velvet-muted">
          {label}
        </p>
        <p className="font-display font-semibold text-[30px] leading-tight text-velvet-plum tabular-nums mt-0.5">
          {value}
        </p>
        {sub && <p className="text-[12.5px] text-velvet-muted mt-1">{sub}</p>}
      </div>
    </Card>
  );
}
