// Sticky plum top bar below lg with 44px menu trigger, Fredoka title, and storefront link; props: { onOpenMenu }.
import React from 'react';
import { Link } from 'react-router-dom';
import { Menu, Store } from 'lucide-react';

export default function AdminTopBar({ onOpenMenu }) {
  return (
    <header className="lg:hidden sticky top-0 z-40 bg-velvet-plum text-white flex items-center justify-between px-3 h-console-topbar border-b border-white/15">
      <button
        type="button"
        aria-label="Open admin menu"
        onClick={onOpenMenu}
        className="w-11 h-11 min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-console text-white hover:bg-white/10 transition-colors duration-fast focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-velvet-golden"
      >
        <Menu className="w-6 h-6" aria-hidden="true" />
      </button>

      <span className="font-display font-semibold text-lg text-white">Admin</span>

      <Link
        to="/"
        aria-label="Storefront"
        className="w-11 h-11 min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-console text-white hover:bg-white/10 transition-colors duration-fast focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-velvet-golden"
      >
        <Store className="w-5 h-5" aria-hidden="true" />
      </Link>
    </header>
  );
}
