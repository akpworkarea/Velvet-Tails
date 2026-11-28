// Formatted currency price display in Fredoka; props: { paise, className = '' }.
import React from 'react';
import { formatPrice } from '@/utils/formatters.js';
import { cn } from '@/utils/cn';

export default function Price({ paise, className = '' }) {
  return (
    <span className={cn('font-display font-semibold text-velvet-purple', className)}>
      {formatPrice(paise || 0)}
    </span>
  );
}