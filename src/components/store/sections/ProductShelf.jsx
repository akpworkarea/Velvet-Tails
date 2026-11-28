// Titled product row (horizontal snap rail on phones, 2/4-column grid from tablet up); props: { eyebrow, title, accent, viewAll, products = [], loading = false, count = 4 }.
import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import Container from './Container';
import ProductCard from '../catalog/ProductCard';
import Button from '../ui/Button';
import { cn } from '@/utils/cn';
import { recipes } from '@/theme/recipes';

function ShelfSkeleton() {
  return (
    <div className="bg-white rounded-tag-sm md:rounded-tag border-3 border-velvet-plum shadow-sticker-sm p-3.5 space-y-3 animate-pulse flex flex-col items-center">
      <div className="w-5 h-5 rounded-full border-3 border-velvet-plum bg-velvet-page" />
      <div className="aspect-square w-full bg-velvet-lavender rounded-[20px] border-2 border-velvet-plum/30" />
      <div className="h-4 bg-velvet-lavender-deep/70 rounded-full w-3/4" />
      <div className="h-3 bg-velvet-lavender rounded-full w-1/2" />
      <div className="h-11 bg-velvet-lavender rounded-full w-full" />
    </div>
  );
}

export default function ProductShelf({
  eyebrow,
  title,
  accent,
  viewAll,
  products = [],
  loading = false,
  count = 4,
}) {
  if (!loading && !products.length) return null;

  const cells = loading
    ? Array.from({ length: count }, (_, i) => <ShelfSkeleton key={i} />)
    : products.map((p, idx) => (
        <ProductCard
          key={p._id}
          product={p}
          tilt={idx % 2 === 0 ? 'left' : 'right'}
        />
      ));

  return (
    <Container>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between sm:gap-4 mb-6 md:mb-8">
        <div>
          {eyebrow && (
            <span className={cn(recipes.eyebrow, 'mb-2')}>
              {eyebrow}
            </span>
          )}
          <h2 className="font-display font-semibold text-[30px] md:text-[40px] lg:text-[48px] leading-[1.1] text-velvet-plum">
            {title}{' '}
            {accent && (
              <span className="inline-block bg-velvet-golden text-velvet-plum px-3 py-0.5 rounded-2xl border-2 border-velvet-plum -rotate-2">
                {accent}
              </span>
            )}
          </h2>
        </div>

        {viewAll && (
          <Link to={viewAll.to} className="shrink-0 self-start sm:self-auto">
            <Button variant="secondary" size="sm">
              <span>{viewAll.label}</span>
              <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
        )}
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5 md:gap-5 lg:gap-6">
        {cells.map((cell, i) => (
          <div key={i}>{cell}</div>
        ))}
      </div>
    </Container>
  );
}
