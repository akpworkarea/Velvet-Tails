// src/components/orders/OrderStatusBadge.jsx
import React from 'react';

const STYLES = {
  pending: 'bg-amber-100 text-amber-800',
  confirmed: 'bg-velvet-lavender text-velvet-purple',
  processing: 'bg-velvet-lavender text-velvet-purple',
  shipped: 'bg-velvet-golden/25 text-velvet-golden-dark',
  delivered: 'bg-emerald-100 text-emerald-800',
  cancelled: 'bg-red-100 text-red-800',
  refunded: 'bg-stone-200 text-stone-700',
};

export default function OrderStatusBadge({ status = 'pending', className = '' }) {
  const key = String(status).toLowerCase();
  return (
    <span
      className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider whitespace-nowrap ${
        STYLES[key] || STYLES.confirmed
      } ${className}`}
    >
      {key.replace(/_/g, ' ')}
    </span>
  );
}
