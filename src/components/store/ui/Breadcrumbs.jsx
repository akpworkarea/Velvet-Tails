// Accessible breadcrumb trail in Tag Shop typography; props: { items = [], className = '' }.
import React from 'react';
import { Link } from 'react-router-dom';
import { cn } from '@/utils/cn';
import { recipes } from '@/theme/recipes';

export default function Breadcrumbs({ items = [], className = '' }) {
  if (!items.length) return null;

  return (
    <nav aria-label="Breadcrumb" className={cn('text-sm font-body text-velvet-muted mb-4', className)}>
      <ol className="flex flex-wrap items-center gap-1.5">
        {items.map((item, idx) => {
          const isLast = idx === items.length - 1;
          return (
            <li key={item.label || idx} className="flex items-center gap-1.5">
              {idx > 0 && (
                <span aria-hidden="true" className="text-velvet-muted">
                  /
                </span>
              )}
              {isLast || !item.to ? (
                <span
                  className="font-bold text-velvet-plum"
                  aria-current={isLast ? 'page' : undefined}
                >
                  {item.label}
                </span>
              ) : (
                <Link
                  to={item.to}
                  className={cn(
                    'font-semibold hover:text-velvet-purple transition-colors rounded px-0.5',
                    recipes.focusRing
                  )}
                >
                  {item.label}
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
