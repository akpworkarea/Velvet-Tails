// /account/* shell – sidebar on desktop, scrollable tabs on phones
import React from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { User, MapPin, Package, Heart, Star, Bell } from 'lucide-react';
import { initialsOf } from '@/utils/formatters';

const LINKS = [
  { to: '/account', label: 'Profile', Icon: User, end: true },
  { to: '/account/orders', label: 'Orders', Icon: Package },
  { to: '/account/addresses', label: 'Addresses', Icon: MapPin },
  { to: '/account/wishlist', label: 'Wishlist', Icon: Heart },
  { to: '/account/reviews', label: 'My reviews', Icon: Star },
  { to: '/account/waitlist', label: 'Back in stock', Icon: Bell },
];

export default function AccountLayout() {
  const user = useSelector((s) => s.auth.user);
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 font-body text-velvet-ink">
      <div className="flex items-center gap-4 mb-6">
        <span className="w-12 h-12 rounded-full bg-velvet-purple text-white flex items-center justify-center font-display font-bold">{initialsOf(user?.name)}</span>
        <div className="min-w-0">
          <p className="text-[10px] font-bold uppercase tracking-widest text-velvet-golden-dark">My atelier</p>
          <h1 className="font-display text-2xl truncate">Hello, {user?.name?.split(' ')[0]}</h1>
        </div>
      </div>
      <div className="grid lg:grid-cols-[220px_minmax(0,1fr)] gap-6 lg:gap-10 items-start">
        <nav aria-label="Account" className="flex lg:flex-col gap-1.5 overflow-x-auto no-scrollbar bg-white border border-velvet-line rounded-2xl p-2 shadow-card lg:sticky lg:top-24">
          {LINKS.map((l) => (
            <NavLink key={l.to} to={l.to} end={l.end} className={({ isActive }) => `shrink-0 flex items-center gap-2.5 px-4 py-2.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors ${isActive ? 'bg-velvet-purple text-white' : 'text-velvet-ink hover:bg-velvet-lavender'}`}>
              <l.Icon className="w-4 h-4" /> {l.label}
            </NavLink>
          ))}
        </nav>
        <main className="min-w-0"><Outlet /></main>
      </div>
    </div>
  );
}
