// Line items summary card listing product title, unit price, quantity, and line total; props: { items = [] }.
import React from 'react';
import Card from '../ui/Card';
import { formatPrice } from '@/utils/formatters';

export default function OrderItemsCard({ items = [] }) {
  return (
    <Card className="p-5">
      <h2 className="font-display font-semibold text-[17px] text-velvet-plum mb-3">Order Items</h2>
      <ul className="divide-y divide-velvet-line list-none p-0 m-0">
        {items.map((item, index) => (
          <li
            key={item._id || `${item.title}-${index}`}
            className="py-3 first:pt-0 last:pb-0 flex items-start justify-between gap-4"
          >
            <div className="min-w-0 flex-1">
              <h3 className="text-[13.5px] font-bold text-velvet-ink leading-snug">{item.title}</h3>
              <p className="text-xs text-velvet-muted mt-1 tabular-nums">Quantity: {item.qty}</p>
              <p className="text-xs text-velvet-muted tabular-nums">
                Price: {formatPrice(item.price)} each
              </p>
            </div>
            <div className="text-[13.5px] font-extrabold text-velvet-plum tabular-nums whitespace-nowrap">
              {formatPrice(item.price * item.qty)}
            </div>
          </li>
        ))}
      </ul>
    </Card>
  );
}
