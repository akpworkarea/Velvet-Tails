// Shared order helpers (guide §10.4, §10.5, §12)
export const PAY_WINDOW_MS = 15 * 60 * 1000;

export const orderNo = (o) => o.orderNumber || o._id.slice(-8).toUpperCase();

/** pending + unpaid + created < 15 min ago → customer may still pay */
export const payTimeLeftMs = (o, now = Date.now()) =>
  o.status === 'pending' && o.payment?.status === 'pending' ? new Date(o.createdAt).getTime() + PAY_WINDOW_MS - now : 0;

export const canCancel = (o) => !o.logistics?.awb && ['pending', 'confirmed'].includes(o.status);

export const canReturn = (o, days = 15) =>
  o.status === 'delivered' && !o.returnRequest?.requested && !!o.logistics?.deliveredAt && (Date.now() - new Date(o.logistics.deliveredAt)) / 86400000 <= days;

export const PAYMENT_LABEL = { pending: 'Pending', paid: 'Paid', failed: 'Failed', refunded: 'Refunded', verification_failed: 'Verification failed – contact support' };
export const REFUND_LABEL = { none: '', requested: 'Refund requested', processing: 'Refund processing', refunded: 'Refunded', failed: 'Refund declined' };
export const RETURN_LABEL = { requested: 'Return requested', approved: 'Return approved', pickup_scheduled: 'Pickup scheduled', picked_up: 'Picked up', completed: 'Return completed', rejected: 'Return declined' };
export const LOGISTICS_LABEL = { created: 'Shipment created', shipped: 'Shipped', in_transit: 'In transit', out_for_delivery: 'Out for delivery', delivered: 'Delivered', rto: 'Returning to origin', cancelled: 'Shipment cancelled' };

export const mmss = (ms) => {
  const s = Math.max(0, Math.floor(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};
