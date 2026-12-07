// Shipping address display card; props: { address, title = 'Shipping Address' }.
import React from 'react';
import { MapPin } from 'lucide-react';
import Card from '../ui/Card';

export default function AddressCard({ address, title = 'Shipping Address' }) {
  if (!address) return null;

  return (
    <Card className="p-5">
      <div className="flex items-center gap-2 mb-3">
        <MapPin className="w-4 h-4 text-velvet-purple shrink-0" aria-hidden="true" />
        <h2 className="font-display font-semibold text-[17px] text-velvet-plum">{title}</h2>
      </div>
      <address className="not-italic text-[13px] text-velvet-muted space-y-1 leading-relaxed">
        <p className="font-bold text-velvet-ink">{address.name}</p>
        <p className="tabular-nums">{address.phone}</p>
        <p>{address.street}</p>
        <p>
          {address.city}, {address.state} {address.pincode}
        </p>
        <p>{address.country || 'India'}</p>
      </address>
    </Card>
  );
}
