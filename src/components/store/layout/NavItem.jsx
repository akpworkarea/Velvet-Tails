// Top-bar desktop navigation pill with lavender hover and active gold inset underline; props: { to, end = false, useLink = false, active = false, className = '', children, ...props }.
import React from 'react';
import { Link, NavLink } from 'react-router-dom';
import { cn } from '@/utils/cn';
import { recipes } from '@/theme/recipes';

const baseCls = cn(
  'relative inline-flex items-center min-h-[44px] max-w-[180px] px-2.5 2xl:px-3.5 py-2 rounded-full text-[13px] font-extrabold uppercase tracking-[0.08em] whitespace-nowrap transition-colors',
  recipes.focusRing
);

function NavContent({ children, active }) {
  return (
    <>
      <span className="inline-flex items-center min-w-0">{children}</span>
      {active && (
        <span
          aria-hidden="true"
          className="absolute bottom-1 left-3 right-3 h-1 bg-velvet-golden pointer-events-none"
        />
      )}
    </>
  );
}

export default function NavItem({
  to,
  end = false,
  useLink = false,
  active = false,
  className = '',
  children,
  ...props
}) {
  if (useLink) {
    return (
      <Link
        to={to}
        className={cn(
          baseCls,
          active
            ? 'text-velvet-purple hover:bg-velvet-lavender'
            : 'text-velvet-plum hover:bg-velvet-lavender',
          className
        )}
        {...props}
      >
        <NavContent active={active}>{children}</NavContent>
      </Link>
    );
  }

  return (
    <NavLink
      to={to}
      end={end}
      className={({ isActive }) =>
        cn(
          baseCls,
          isActive
            ? 'text-velvet-purple hover:bg-velvet-lavender'
            : 'text-velvet-plum hover:bg-velvet-lavender',
          className
        )
      }
      {...props}
    >
      {({ isActive }) => <NavContent active={isActive}>{children}</NavContent>}
    </NavLink>
  );
}
