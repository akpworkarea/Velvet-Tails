// Decorative perks pill list for the Tag Shop AuthShell brand panel; no props.
import React from 'react';
import { Package, MapPin, Heart } from 'lucide-react';

const PERKS = [
  { icon: Package, text: 'Track every order, from atelier to doorstep' },
  { icon: MapPin, text: 'Saved details for faster checkout' },
  { icon: Heart, text: 'Wishlist your companion’s favourites' },
];

export default function AuthPerks() {
  return (
    <ul className="space-y-3" aria-label="Member benefits">
      {PERKS.map((perk) => {
        const Icon = perk.icon;
        return (
          <li
            key={perk.text}
            className="bg-white/[0.08] border-2 border-velvet-golden/50 rounded-full p-2 pr-4 flex items-center gap-3"
          >
            <span
              aria-hidden="true"
              className="w-[38px] h-[38px] rounded-full bg-velvet-golden text-velvet-plum flex items-center justify-center shrink-0"
            >
              <Icon className="w-[18px] h-[18px]" strokeWidth={2.25} />
            </span>
            <span className="text-[15px] font-semibold text-white leading-snug">{perk.text}</span>
          </li>
        );
      })}
    </ul>
  );
}
