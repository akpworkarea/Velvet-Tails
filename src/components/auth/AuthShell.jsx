// src/components/auth/AuthShell.jsx
// Shared layout for sign in / register: brand panel on large screens, single card on phones.
import React from 'react';
import { Package, MapPin, Heart } from 'lucide-react';

const PERKS = [
  { icon: Package, text: 'Track every order, from atelier to doorstep' },
  { icon: MapPin, text: 'Saved details for faster checkout' },
  { icon: Heart, text: 'Wishlist your companion’s favourites' },
];

export default function AuthShell({ eyebrow, title, accent, subtitle, children, footer }) {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-14 font-body text-velvet-ink">
      <div className="grid grid-cols-1 lg:grid-cols-5 bg-white border border-velvet-line rounded-3xl shadow-card overflow-hidden">
        <aside className="hidden lg:flex lg:col-span-2 flex-col justify-between p-10 bg-gradient-to-br from-velvet-plum via-velvet-purple-dark to-velvet-purple text-white">
          <div className="space-y-3">
            <span className="text-[10px] font-bold uppercase tracking-widest text-velvet-golden">The Velvet Tails</span>
            <h2 className="font-display text-3xl leading-tight">
              Where paws
              <span className="block font-accent italic font-medium text-velvet-lavender-deep">meet plush.</span>
            </h2>
          </div>
          <ul className="space-y-4">
            {PERKS.map((perk) => {
              const Icon = perk.icon;
              return (
                <li key={perk.text} className="flex items-start gap-3 text-sm text-white/85 leading-snug">
                  <span className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center shrink-0">
                    <Icon className="w-4 h-4 text-velvet-golden" />
                  </span>
                  <span className="pt-1">{perk.text}</span>
                </li>
              );
            })}
          </ul>
        </aside>

        <div className="lg:col-span-3 p-6 sm:p-10 lg:p-12 space-y-6">
          <div className="text-center lg:text-left space-y-2">
            {eyebrow && (
              <span className="text-[10px] font-bold uppercase tracking-widest text-velvet-golden-dark">{eyebrow}</span>
            )}
            <h1 className="font-display text-2xl sm:text-3xl text-velvet-ink">
              {title} {accent && <span className="font-accent italic text-velvet-purple">{accent}</span>}
            </h1>
            {subtitle && <p className="text-xs sm:text-sm text-velvet-muted">{subtitle}</p>}
          </div>

          {children}

          {footer && (
            <div className="pt-5 border-t border-velvet-line text-center lg:text-left text-xs text-velvet-muted">
              {footer}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
