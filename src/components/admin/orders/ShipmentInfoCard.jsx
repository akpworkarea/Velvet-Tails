// Shiprocket logistics lavender card with courier, monospace AWB, ship date, and external tracking link button; props: { logistics }.
import React from 'react';
import { PackageCheck } from 'lucide-react';
import Card from '../ui/Card';
import KeyValueRow from './KeyValueRow';
import { formatDate } from '@/utils/formatters';

export default function ShipmentInfoCard({ logistics }) {
  if (!logistics?.awb) return null;

  return (
    <Card className="p-5 !bg-velvet-lavender">
      <div className="flex items-center gap-2 mb-3">
        <PackageCheck className="w-5 h-5 text-velvet-purple shrink-0" aria-hidden="true" />
        <h2 className="font-display font-semibold text-[17px] text-velvet-plum">
          Shipping Information
        </h2>
      </div>

      <dl className="divide-y divide-velvet-line">
        <KeyValueRow label="Courier" value={logistics.courierName} />
        <KeyValueRow label="AWB Number" value={logistics.awb} mono />
        <KeyValueRow label="Shipped On" value={formatDate(logistics.shippedAt)} />
      </dl>

      <div className="mt-4 pt-4 border-t border-velvet-line">
        <a
          href={`https://shiprocket.co/tracking/${logistics.awb}`}
          target="_blank"
          rel="noopener noreferrer"
          className="w-full sm:w-auto min-h-console-touch md:min-h-console-control px-4 py-2 inline-flex items-center justify-center rounded-console border border-velvet-purple bg-white text-velvet-purple hover:bg-velvet-lavender-deep text-[13.5px] font-extrabold transition-colors duration-fast focus-visible:outline-none focus-visible:border-velvet-purple focus-visible:ring-2 focus-visible:ring-velvet-purple/20"
        >
          Track Shipment →
        </a>
      </div>
    </Card>
  );
}
