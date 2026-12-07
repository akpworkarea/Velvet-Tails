// Card section with 20px padding, Fredoka 17px title, optional inline meta, and right action slot; props: { title, meta, right, children, className = '', bodyClassName = '' }.
import React from 'react';
import Card from './Card';
import { cn } from '@/utils/cn';

export default function FormSection({
  title,
  meta,
  right,
  children,
  className = '',
  bodyClassName = '',
}) {
  return (
    <Card className={cn('!p-5', className)}>
      {(title || right) && (
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          {title && (
            <h2 className="font-display font-semibold text-[17px] leading-snug text-velvet-plum">
              {title}
              {meta && (
                <span className="ml-1.5 font-body font-semibold text-xs text-velvet-muted">
                  {meta}
                </span>
              )}
            </h2>
          )}
          {right && <div className="shrink-0">{right}</div>}
        </div>
      )}
      <div className={cn('space-y-4', bodyClassName)}>{children}</div>
    </Card>
  );
}
