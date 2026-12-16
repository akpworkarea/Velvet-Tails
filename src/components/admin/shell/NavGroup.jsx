// Labeled navigation section inside AdminSidebar and AdminDrawer; props: { title, items, counts, onItemClick }.
import React from 'react';
import NavItem from './NavItem';

export default function NavGroup({ title, items = [], counts = {}, onItemClick }) {
  return (
    <div>
      <p className="px-3 mb-1.5 text-[11px] font-extrabold uppercase tracking-widest text-velvet-golden">
        {title}
      </p>
      <ul className="space-y-0.5">
        {items.map((item) => (
          <li key={item.to}>
            <NavItem
              to={item.to}
              label={item.label}
              Icon={item.Icon}
              end={item.end}
              except={item.except}
              badgeCount={item.badge ? counts[item.badge] : 0}
              onClick={onItemClick}
            />
          </li>
        ))}
      </ul>
    </div>
  );
}
