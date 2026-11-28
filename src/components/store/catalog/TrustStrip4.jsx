// Four brand trust cards shown under listings (Figma "Shop" page)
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
    { Icon: Truck, title: 'Express Delivery', text: threshold ? `Free shipping over ${formatPrice(threshold).replace('.00', '')}` : 'Free shipping on qualifying orders' },
    { Icon: RefreshCw, title: `Easy ${RETURN_DAYS}-Day Returns`, text: 'Happiness guaranteed' },
  ];
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 p-6 sm:p-8 bg-white rounded-3xl border border-velvet-line shadow-card font-body">
      {items.map((it) => (
        <div key={it.title} className="flex items-center gap-3.5 p-2">
          <div className="w-10 h-10 rounded-full bg-velvet-lavender text-velvet-purple flex items-center justify-center shrink-0">
            <it.Icon className="w-5 h-5" />
          </div>
          <div>
            <h5 className="text-xs font-bold uppercase tracking-wider text-velvet-ink">{it.title}</h5>
            <p className="text-[11px] text-velvet-muted">{it.text}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
