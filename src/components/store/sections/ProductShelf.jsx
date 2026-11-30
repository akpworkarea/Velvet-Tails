// Titled product row (2 cols on mobile, 4 cols from md+); props: { eyebrow, title, accent, viewAll, products = [], loading = false, count = 4 }.
import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import Container from './Container';
import ProductCard from '../catalog/ProductCard';
import ProductSkeleton from '../catalog/ProductSkeleton';
import { cn } from '@/utils/cn';
import { recipes } from '@/theme/recipes';

const SHELF_GRID = 'grid-cols-2 md:grid-cols-4 gap-3.5 md:gap-5 lg:gap-6';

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

  return (
    <Container>
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between sm:gap-4 mb-6 md:mb-8">
        <div>
          {eyebrow && (
            <span className={cn(recipes.eyebrow, 'mb-2')}>
              {eyebrow}
            </span>
          )}
          <h2 className="font-display font-semibold text-[28px] md:text-[40px] leading-[1.1] text-velvet-plum">
            {title}{' '}
            {accent && (
              <span className="inline-block bg-velvet-golden text-velvet-plum px-3 py-0.5 rounded-2xl border-2 border-velvet-plum -rotate-2">
                {accent}
              </span>
            )}
          </h2>
        </div>

        {viewAll && (
          <Link
            to={viewAll.to}
            className={cn(
              'inline-flex items-center gap-1.5 min-h-[44px] self-start sm:self-auto text-sm font-extrabold text-velvet-purple underline underline-offset-4 decoration-2 hover:text-velvet-plum transition-colors rounded-lg px-1 shrink-0',
              recipes.focusRing
            )}
          >
            <span>{viewAll.label}</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        )}
      </div>

      {loading ? (
        <ProductSkeleton count={count} gridClass={SHELF_GRID} />
      ) : (
        <div className={cn('grid', SHELF_GRID)}>
          {products.map((p, idx) => (
            <ProductCard
              key={p._id}
              product={p}
              tilt={idx % 2 === 0 ? 'left' : 'right'}
            />
          ))}
        </div>
      )}
    </Container>
  );
}
