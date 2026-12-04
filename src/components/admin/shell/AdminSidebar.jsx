// Presentational admin sidebar navigation content shared by desktop rail and mobile drawer; props: { groups, counts, userEmail, onItemClick, className = '' }.
import React from 'react';
import { Link } from 'react-router-dom';
import { Store } from 'lucide-react';
import NavGroup from './NavGroup';
import { cn } from '@/utils/cn';

export default function AdminSidebar({
  groups = [],
  counts = {},
  userEmail,
  onItemClick,
  className = '',
}) {
  return (
    <div className={cn('flex flex-col h-full px-4 py-5 gap-6', className)}>
      <Link
        to="/admin"
        onClick={onItemClick}
        className="flex items-center gap-2 px-2 rounded-console focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-velvet-golden"
      >
        <span className="font-display font-semibold text-xl text-white tracking-tight">
          The Velvet Tails
        </span>
        <span className="text-[10.5px] font-extrabold uppercase tracking-wider bg-velvet-golden text-velvet-plum px-2 py-0.5 rounded-full leading-none shrink-0">
          Admin
        </span>
      </Link>

      <nav className="space-y-5 flex-1" aria-label="Admin">
        {groups.map((group) => (
          <NavGroup
            key={group.title}
            title={group.title}
            items={group.items}
            counts={counts}
            onItemClick={onItemClick}
          />
        ))}
      </nav>

      <div className="mt-auto pt-4 border-t border-white/15 space-y-1.5">
        {userEmail && (
          <p className="px-3 text-xs text-velvet-lavender/75 truncate">{userEmail}</p>
        )}
        <Link
          to="/"
          onClick={onItemClick}
          className="flex items-center gap-2.5 px-3 py-2 min-h-console-touch lg:min-h-console-control rounded-console text-[13.5px] font-bold text-velvet-lavender hover:text-white hover:bg-white/[0.08] transition-colors duration-fast focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-velvet-golden"
        >
          <Store className="w-[18px] h-[18px] shrink-0" aria-hidden="true" />
          <span>View storefront</span>
        </Link>
      </div>
    </div>
  );
}
