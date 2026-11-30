// Four-card trust strip for Dogs/Cats landing page delegating to shared TrustStrip; props: { threshold }.
import React from 'react';
import { Award, RefreshCw, ShieldCheck, Truck } from 'lucide-react';
import { RETURN_DAYS } from '@/config/storeRules';
import { formatPrice } from '@/utils/formatters';
import TrustStrip from '../sections/TrustStrip';

export default function PetTrust({ threshold }) {
  const items = [
    { icon: Award, title: 'Premium Quality', text: 'Artisanal non-toxic craft' },
    { icon: ShieldCheck, title: 'Pet-Friendly Safe', text: '100% vet-vetted materials' },
    {
      icon: Truck,
      title: 'Express Delivery',
      text: threshold
        ? `Free above ${formatPrice(threshold).replace('.00', '')}`
        : 'Free on qualifying orders',
    },
    { icon: RefreshCw, title: `${RETURN_DAYS}-Day Returns`, text: 'Happiness guaranteed' },
  ];

  return <TrustStrip items={items} />;
}
