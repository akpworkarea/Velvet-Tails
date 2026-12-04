// Footer navigation column with Fredoka gold heading and lavender links; props: { title, links = [], className = '', children }.
import React from 'react';
import { Link } from 'react-router-dom';
import { cn } from '@/utils/cn';
import { recipes } from '@/theme/recipes';

export default function FooterColumn({ title, links = [], className = '', children }) {
  return (
    <div className={cn('space-y-3.5', className)}>
      <h4 className="font-display font-semibold text-base text-velvet-golden tracking-wide">
        {title}
      </h4>
      {links.length > 0 && (
        <ul className="space-y-2 text-sm text-velvet-lavender">
          {links.map((item) => (
            <li key={`${item.to}-${item.label}`}>
              <Link
                to={item.to}
                className={cn(
                  'inline-flex items-center min-h-[32px] py-0.5 text-velvet-lavender hover:text-velvet-golden transition-colors rounded',
                  recipes.focusRing
                )}
              >
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      )}
      {children}
    </div>
  );
}
