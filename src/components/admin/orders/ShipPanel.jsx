// Ready-to-ship Plum Console lavender-deep card triggering Shiprocket shipment creation; props: { onShipClick, isLoading = false }.
import React from 'react';
import { Truck } from 'lucide-react';
import Card from '../ui/Card';
import Btn from '../ui/Btn';

export default function ShipPanel({ onShipClick, isLoading = false }) {
  return (
    <Card className="p-5 !bg-velvet-lavender-deep !border-velvet-purple">
      <div className="flex items-center gap-2 mb-2">
        <Truck className="w-5 h-5 text-velvet-purple shrink-0" aria-hidden="true" />
        <h2 className="font-display font-semibold text-[17px] text-velvet-plum">Ship Order</h2>
      </div>
      <p className="text-[13px] text-velvet-muted mb-4 leading-relaxed">
        This order is ready to be shipped. Click below to create a shipment via Shiprocket.
      </p>
      <Btn variant="primary" onClick={onShipClick} busy={isLoading} className="w-full sm:w-auto">
        {!isLoading && <Truck className="w-4 h-4" aria-hidden="true" />}
        {isLoading ? 'Shipping...' : 'Ship Order'}
      </Btn>
    </Card>
  );
}
