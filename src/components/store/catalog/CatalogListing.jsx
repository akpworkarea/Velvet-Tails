// Server-driven product listing with toolbar, filters, grid/list view, and pagination; props: { id, locked, collection, limit, noun, gridClass, emptyHint, onResult }.
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, Search } from 'lucide-react';

import useProductListing from '@/hooks/useProductListing';
import { hasActiveFilters } from '@/utils/catalogParams';
import { cn } from '@/utils/cn';
import { recipes } from '@/theme/recipes';

import ProductCard from './ProductCard';
import ProductSkeleton from './ProductSkeleton';
import FilterSidebar from './FilterSidebar';
import FilterSheet from './FilterSheet';
import ActiveFilters from './ActiveFilters';
import CatalogToolbar from './CatalogToolbar';
import Pagination from '../ui/Pagination';
import StickerCard from '../ui/StickerCard';
import Button from '../ui/Button';
import Reveal from '../ui/Reveal';

export default function CatalogListing({
  id = 'catalog',
  locked = {},
  collection = null,
  limit,
  noun,
  gridClass = 'grid-cols-2 md:grid-cols-3 xl:grid-cols-3',
  emptyHint = 'Try removing a filter or choosing another category.',
  onResult, // (listing) => void — lets pages react to didYouMean / collection data
}) {
  const L = useProductListing({ locked, collection, limit });
  const { filters, setFilters, setFilter, clearAllFilters } = L;
  const [sheetOpen, setSheetOpen] = useState(false);
  const [isListView, setIsListView] = useState(false);

  React.useEffect(() => {
    onResult?.(L);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [L.collection, L.total, L.didYouMean, L.loading]);

  const first = L.total === 0 ? 0 : (L.page - 1) * L.limit + 1;
  const last = Math.min(L.page * L.limit, L.total);
  const hide = Object.keys(locked).filter((k) => locked[k]);
  const sort = filters.sort || (filters.q ? 'relevance' : 'featured');
  const firstLoad = L.loading && !L.items.length;
  const skipReveal =
    isListView || L.page > 1 || hasActiveFilters(filters, locked) || Boolean(filters.sort);

  const goToPage = (n) => {
    setFilter('page', n);
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const panelProps = { facets: L.facets, filters, setFilters, clearAllFilters, locked };

  return (
    <div id={id}>
      <CatalogToolbar
        total={L.total}
        from={first}
        to={last}
        noun={noun}
        sort={sort}
        showRelevance={!!filters.q}
        onSortChange={(s) => setFilter('sort', s)}
        onOpenFilterSheet={() => setSheetOpen(true)}
        isListView={isListView}
        onToggleView={setIsListView}
      />

      <ActiveFilters
        filters={filters}
        facets={L.facets}
        setFilters={setFilters}
        clearAllFilters={clearAllFilters}
        hide={hide}
        className="pt-4"
      />

      <div className="grid grid-cols-1 lg:grid-cols-[270px_minmax(0,1fr)] gap-8 pt-6">
        <div className="hidden lg:block">
          <FilterSidebar {...panelProps} />
        </div>

        <div className="min-w-0">
          {firstLoad ? (
            <ProductSkeleton count={8} />
          ) : L.error ? (
            <StickerCard
              fill="white"
              shadow="md"
              role="alert"
              className="text-center py-12 px-6 md:p-10 space-y-4"
            >
              <div className="w-14 h-14 mx-auto rounded-full border-3 border-velvet-plum bg-velvet-golden text-velvet-plum flex items-center justify-center">
                <AlertCircle className="w-7 h-7" />
              </div>
              <p className="text-base font-bold text-velvet-plum">{L.error}</p>
              <Button type="button" variant="primary" size="md" onClick={L.reload}>
                Retry Loading
              </Button>
            </StickerCard>
          ) : L.items.length === 0 ? (
            <StickerCard
              fill="white"
              shadow="md"
              className="text-center py-12 px-6 md:p-10 space-y-4"
            >
              <div className="w-14 h-14 mx-auto rounded-full border-3 border-velvet-plum bg-velvet-golden text-velvet-plum flex items-center justify-center">
                <Search className="w-7 h-7" />
              </div>
              <h3 className="font-display font-bold text-2xl text-velvet-plum">
                No pieces match{filters.q ? ` “${filters.q}”` : ' your filters'}
              </h3>
              {L.didYouMean && (
                <p className="text-sm text-velvet-ink">
                  Did you mean{' '}
                  <button
                    type="button"
                    onClick={() => setFilters({ q: L.didYouMean })}
                    className={cn('font-extrabold text-velvet-purple underline rounded px-1', recipes.focusRing)}
                  >
                    {L.didYouMean}
                  </button>
                  ?
                </p>
              )}
              <p className="text-sm text-velvet-muted max-w-md mx-auto">{emptyHint}</p>
              <div className="flex flex-wrap justify-center gap-3 pt-1">
                {hasActiveFilters(filters, locked) && (
                  <Button type="button" variant="primary" size="md" onClick={clearAllFilters}>
                    Clear All Filters
                  </Button>
                )}
                <Link
                  to="/shop"
                  className={cn(
                    'inline-flex items-center justify-center gap-2 rounded-full font-body font-extrabold uppercase tracking-wider text-[15px] md:text-base px-6 py-3 min-h-[48px] bg-white hover:bg-velvet-lavender text-velvet-plum border-3 border-velvet-plum shadow-sticker-sm',
                    recipes.stickerInteractive,
                    recipes.focusRing
                  )}
                >
                  Browse everything
                </Link>
              </div>
            </StickerCard>
          ) : (
            <div
              className={cn(
                'transition-opacity duration-base',
                L.loading && 'opacity-60',
                isListView
                  ? 'flex flex-col gap-4'
                  : cn('grid gap-x-3 gap-y-[18px] md:gap-x-[18px] md:gap-y-6 lg:gap-[26px]', gridClass)
              )}
              aria-busy={L.loading}
            >
              {L.items.map((p, idx) => (
                <Reveal key={p._id} index={idx} disabled={skipReveal} className="h-full">
                  <ProductCard product={p} compact={isListView} />
                </Reveal>
              ))}
            </div>
          )}

          {!firstLoad && !L.error && L.total > 0 && (
            <div className="pt-6 mt-10 border-t-2 border-dashed border-velvet-plum/30 text-center">
              <p className="text-xs sm:text-sm text-velvet-muted font-semibold">
                Showing <span className="font-extrabold text-velvet-plum">{last}</span> of{' '}
                <span className="font-extrabold text-velvet-plum">{L.total}</span> products
              </p>
              <Pagination currentPage={L.page} totalPages={L.totalPages} onPageChange={goToPage} />
            </div>
          )}
        </div>
      </div>

      <FilterSheet
        isOpen={sheetOpen}
        onClose={() => setSheetOpen(false)}
        resultCount={L.total}
        {...panelProps}
      />
    </div>
  );
}
