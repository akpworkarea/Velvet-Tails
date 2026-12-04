// 44x44 round ghost icon button or Link for header utility actions; props: { to, label, className = '', badge = null, children, ...props }.
import React from 'react';
import { Link } from 'react-router-dom';
import { cn } from '@/utils/cn';
import { recipes } from '@/theme/recipes';

const btnCls = cn(
  'relative w-11 h-11 min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-full border-2 border-transparent text-velvet-plum hover:bg-velvet-lavender hover:border-velvet-plum transition-colors',
  recipes.focusRing
);

export default function HeaderIconButton({
  to,
  label,
  className = '',
  badge = null,
  children,
  ...props
}) {
  if (to) {
    return (
      <Link to={to} aria-label={label} className={cn(btnCls, className)} {...props}>
        {children}
        {badge}
      </Link>
    );
  }

  return (
    <button type="button" aria-label={label} className={cn(btnCls, className)} {...props}>
      {children}
      {badge}
    </button>
  );
}
