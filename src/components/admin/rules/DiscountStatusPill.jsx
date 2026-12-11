// Discount status badge styled with toneCls from orderStyles and symbol/border pairing; props: { status: { text, color }, className = '' }.
import React from 'react';
import { toneCls } from '../ui/orderStyles.js';
import { cn } from '@/utils/cn';

export default function DiscountStatusPill({ status, className = '' }) {
  if (!status) return null;

  return (
    <span
      className={cn(
        'inline-flex items-center px-2.5 py-0.5 rounded-full text-[10.5px] font-extrabold uppercase tracking-wide leading-tight whitespace-nowrap',
        toneCls(status.color),
        className
      )}
    >
      {status.text}
    </span>
  );
}
