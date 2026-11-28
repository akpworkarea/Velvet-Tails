// src/components/store/catalog/ProductGrid.jsx
import React from 'react';
import ProductCard from './ProductCard';

export default function ProductGrid({
  products = [],
  isListView = false,
  compact = false,
  className = '',
}) {
  if (!products.length) return null;

  if (isListView) {
    return (
      <div className={`flex flex-col gap-4 ${className}`}>
        {products.map((product) => (
          <ProductCard key={product._id} product={product} compact={true} />
        ))}
      </div>
    );
  }

  return (
    <div
      className={`grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-3 gap-4 sm:gap-6 ${className}`}
    >
      {products.map((product) => (
        <ProductCard key={product._id} product={product} compact={compact} />
      ))}
    </div>
  );
}
