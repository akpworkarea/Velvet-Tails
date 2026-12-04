// Dashboard action tile linking to a moderation or fulfillment queue; props: { label, value = 0, description, to, icon: Icon, linkLabel = 'Open queue', className = '' }.
import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import Card from './Card';
import { cn } from '@/utils/cn';

export default function TodoTile({
  label,
  value = 0,
  description,
  to,
  icon: Icon,
  linkLabel = 'View queue',
  className = '',
}) {
  const count = value ?? 0;

  return (
    <Link
      to={to}
      className={cn(
        'group block rounded-console-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-velvet-purple/20',
        className
      )}
    >
      <Card className="p-5 h-full flex flex-col justify-between transition-colors duration-fast group-hover:border-velvet-plum">
        <div>
          <div className="flex items-start justify-between">
            <span
              aria-hidden="true"
              className="w-11 h-11 rounded-console bg-velvet-lavender border border-velvet-line text-velvet-purple flex items-center justify-center shrink-0"
            >
              {Icon && <Icon className="w-5 h-5" />}
            </span>
            {Number(count) > 0 && (
              <span
                aria-hidden="true"
                className="w-2.5 h-2.5 rounded-full bg-velvet-golden border border-velvet-plum shrink-0"
              />
            )}
          </div>
          <p className="font-display font-semibold text-[28px] leading-tight text-velvet-plum tabular-nums mt-4">
            {count}
          </p>
          <p className="text-sm font-extrabold text-velvet-ink mt-1">{label}</p>
          {description && <p className="text-xs text-velvet-muted mt-1">{description}</p>}
        </div>
        <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-extrabold text-velvet-purple underline underline-offset-4 group-hover:text-velvet-plum">
          {linkLabel}
          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
        </span>
      </Card>
    </Link>
  );
}
