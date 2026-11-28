// src/components/store/ui/Breadcrumbs.jsx
import React from 'react';
import { Link } from 'react-router-dom';

export default function Breadcrumbs({ items = [], className = '' }) {
  if (!items.length) return null;

  return (
    <nav aria-label="Breadcrumb" className={`text-xs font-body text-velvet-muted mb-4 ${className}`}>
      <ol className="flex flex-wrap items-center gap-1.5">
        {items.map((item, idx) => {
          const isLast = idx === items.length - 1;
          return (
            <li key={item.label || idx} className="flex items-center gap-1.5">
              {idx > 0 && <span className="text-velvet-muted/60">/</span>}
              {isLast || !item.to ? (
                <span className="font-semibold text-velvet-ink" aria-current={isLast ? 'page' : undefined}>
                  {item.label}
                </span>
              ) : (
                <Link to={item.to} className="hover:text-velvet-purple transition-colors">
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
