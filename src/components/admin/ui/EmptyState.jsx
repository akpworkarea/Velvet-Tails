// Centered empty state card with 56px lavender icon disc, Fredoka title, muted copy, and optional action; props: { icon: Icon, title, description, action = null, className = '' }.
import React from 'react';
import Card from './Card';
import { cn } from '@/utils/cn';

export default function EmptyState({
  icon: Icon,
  title,
  description,
  action = null,
  className = '',
}) {
  return (
    <Card className={cn('px-6 py-12 text-center', className)}>
      {Icon && (
        <span
          aria-hidden="true"
          className="mx-auto w-14 h-14 rounded-full bg-velvet-lavender border border-velvet-line text-velvet-purple flex items-center justify-center"
        >
          <Icon className="w-6 h-6" />
        </span>
      )}
      {title && (
        <h3 className="font-display font-semibold text-lg text-velvet-plum mt-3.5">
          {title}
        </h3>
      )}
      {description && (
        <p className="text-[13px] text-velvet-muted mt-1 max-w-sm mx-auto">
          {description}
        </p>
      )}
      {action && <div className="mt-4 flex justify-center">{action}</div>}
    </Card>
  );
}
