// Account section navigation (horizontal pill bar below lg, sticky sidebar card at lg); uses NavLink with end on Profile.
import React from 'react';
import { NavLink } from 'react-router-dom';
import { User, MapPin, Package, Heart, Star, Bell } from 'lucide-react';
import { cn } from '@/utils/cn';
import { recipes } from '@/theme/recipes';

const LINKS = [
  { to: '/account', label: 'Profile', Icon: User, end: true },
  { to: '/account/orders', label: 'Orders', Icon: Package },
  { to: '/account/addresses', label: 'Addresses', Icon: MapPin },
  { to: '/account/wishlist', label: 'Wishlist', Icon: Heart },
  { to: '/account/reviews', label: 'My reviews', Icon: Star },
  { to: '/account/waitlist', label: 'Back in stock', Icon: Bell },
];

export default function AccountNav() {
  return (
    <nav
      aria-label="Account"
      className="bg-white border-3 border-velvet-plum rounded-full lg:rounded-card shadow-sticker-sm lg:shadow-sticker p-1.5 lg:p-3 flex lg:flex-col gap-1.5 overflow-x-auto no-scrollbar lg:overflow-visible lg:sticky lg:top-[112px]"
    >
      {LINKS.map((l) => (
        <NavLink
          key={l.to}
          to={l.to}
          end={l.end}
          className={({ isActive }) =>
            cn(
              'shrink-0 min-h-[44px] lg:min-h-[48px] flex items-center gap-2.5 px-4 py-2 rounded-full text-sm lg:text-[15px] font-extrabold whitespace-nowrap border-3 transition-colors',
              recipes.focusRing,
              isActive
                ? 'bg-velvet-purple text-white border-velvet-plum shadow-sticker-sm'
                : 'border-transparent text-velvet-plum hover:bg-velvet-lavender'
            )
          }
        >
          <l.Icon className="w-[18px] h-[18px] lg:w-5 lg:h-5 shrink-0" aria-hidden="true" />
          <span>{l.label}</span>
        </NavLink>
      ))}
    </nav>
  );
}
