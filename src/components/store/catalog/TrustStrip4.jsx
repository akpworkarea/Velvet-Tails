// Four Tag Shop outline trust badge cards shown under catalog listings; no props.
import React from 'react';
import { ShieldCheck, Truck, RefreshCw, Award } from 'lucide-react';
import { RETURN_DAYS } from '@/config/storeRules';
import { formatPrice } from '@/utils/formatters';
import { readFreeShipping } from '@/utils/guestStore';

export default function TrustStrip4() {
  const threshold = readFreeShipping();
  const items = [
    { Icon: Award, title: 'Premium Quality', text: 'Artisanal non-toxic craft' },
    { Icon: ShieldCheck, title: 'Pet-Friendly Safe', text: '100% vet-vetted materials' },
    {
      Icon: Truck,
      title: 'Express Delivery',
      text: threshold
        ? `Free shipping over ${formatPrice(threshold).replace('.00', '')}`
        : 'Free shipping on qualifying orders',
    },
    { Icon: RefreshCw, title: `Easy ${RETURN_DAYS}-Day Returns`, text: 'Happiness guaranteed' },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5 md:gap-4 font-body">
      {items.map((it) => (
        <div
          key={it.title}
          className="flex items-center gap-3 p-3.5 sm:px-4 sm:py-3.5 bg-white border-3 border-velvet-plum rounded-card md:rounded-full shadow-sticker-sm"
        >
          <div className="w-10 h-10 rounded-full border-2 border-velvet-plum bg-velvet-golden text-velvet-plum flex items-center justify-center shrink-0">
            <it.Icon className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h5 className="text-xs sm:text-sm font-extrabold text-velvet-plum leading-tight">
              {it.title}
            </h5>
            <p className="text-xs text-velvet-muted leading-snug">{it.text}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
