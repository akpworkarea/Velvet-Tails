// Product grid or list container rendering ProductCard items; props: { products = [], isListView = false, compact = false, className = '' }.
import React from 'react';
import ProductCard from './ProductCard';
import { cn } from '@/utils/cn';

export default function ProductGrid({
  products = [],
  isListView = false,
  compact = false,
  className = '',
}) {
  if (!products.length) return null;

  if (isListView) {
    return (
      <div className={cn('flex flex-col gap-4', className)}>
        {products.map((product) => (
          <ProductCard key={product._id} product={product} compact={true} tilt="none" />
        ))}
      </div>
    );
  }

  return (
    <div
      className={cn(
        'grid grid-cols-2 md:grid-cols-3 gap-x-3 gap-y-[18px] md:gap-x-[18px] md:gap-y-6 lg:gap-[26px]',
        className
      )}
    >
      {products.map((product) => (
        <ProductCard key={product._id} product={product} compact={compact} tilt="auto" />
      ))}
    </div>
  );
}
