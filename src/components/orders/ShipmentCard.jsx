// Shipment tracking panel inside OrderDetails; props: { logistics }.
import React from 'react';
import { Truck } from 'lucide-react';
import StickerCard from '@/components/store/ui/StickerCard';
import { formatDate } from '@/utils/formatters';
import { LOGISTICS_LABEL } from './orderUtils';

export default function ShipmentCard({ logistics }) {
  if (!logistics?.awb && !logistics?.courierName) return null;

  return (
    <StickerCard fill="white" shadow="md" className="p-5 md:p-7 flex items-start gap-4">
      <span
        aria-hidden="true"
        className="w-11 h-11 rounded-full bg-velvet-golden border-3 border-velvet-plum text-velvet-plum flex items-center justify-center shrink-0 shadow-sticker-sm"
      >
        <Truck className="w-5 h-5" strokeWidth={2.25} />
      </span>

      <div className="space-y-1 text-sm">
        <h2 className="font-display font-semibold text-lg text-velvet-plum">Shipment</h2>
        <p className="text-velvet-muted">
          Courier: <span className="font-bold text-velvet-plum">{logistics.courierName || 'Pending'}</span>
        </p>
        <p className="text-velvet-muted">
          AWB: <span className="font-bold text-velvet-plum">{logistics.awb || 'Being assigned'}</span>
        </p>
        {logistics.status && (
          <p className="text-velvet-muted">
            Status:{' '}
            <span className="font-bold text-velvet-plum">
              {LOGISTICS_LABEL[logistics.status] || logistics.status}
            </span>
          </p>
        )}
        {logistics.deliveredAt && (
          <p className="text-velvet-muted">Delivered on {formatDate(logistics.deliveredAt)}</p>
        )}
      </div>
    </StickerCard>
  );
}
