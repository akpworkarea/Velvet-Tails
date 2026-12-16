// Single admin navigation link row with gold active edge marker and optional gold counter pill; props: { to, label, Icon, end = false, badgeCount = 0, onClick }.
import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { cn } from '@/utils/cn';

export default function NavItem({ to, label, Icon, end = false, except, badgeCount = 0, onClick }) {
  const { pathname } = useLocation();
  // lets a parent link stay un-highlighted on a child page that has its own menu entry
  const excluded = Boolean(except) && pathname.startsWith(except);
  return (
    <NavLink
      to={to}
      aria-current={excluded ? 'false' : undefined}
      end={end}
      onClick={onClick}
      className={({ isActive }) =>
        cn(
          'relative flex items-center gap-2.5 px-3 py-2 min-h-console-touch lg:min-h-console-control rounded-console text-[13.5px] font-bold transition-colors duration-fast focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-velvet-golden',
          isActive && !excluded
            ? "bg-white/[0.12] text-white before:content-[''] before:absolute before:-left-4 before:top-1.5 before:bottom-1.5 before:w-1 before:rounded-r before:bg-velvet-golden"
            : 'text-velvet-lavender hover:bg-white/[0.08] hover:text-white'
        )
      }
    >
      {Icon && <Icon className="w-[18px] h-[18px] shrink-0" aria-hidden="true" />}
      <span className="flex-1 truncate">{label}</span>
      {badgeCount > 0 && (
        <span className="min-w-[20px] h-5 px-1.5 rounded-full bg-velvet-golden text-velvet-plum text-[11px] leading-none font-extrabold inline-flex items-center justify-center tabular-nums shrink-0">
          {badgeCount}
        </span>
      )}
    </NavLink>
  );
}
