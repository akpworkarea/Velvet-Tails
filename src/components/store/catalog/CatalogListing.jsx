// src/components/store/catalog/CatalogListing.jsx
// Toolbar + filters (sidebar / sheet) + grid + numbered pagination, all server-driven.
// Used by Shop, Animal, Category, Collection and Search pages.
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Search } from 'lucide-react';

import useProductListing from '@/hooks/useProductListing';
import { hasActiveFilters } from '@/utils/catalogParams';

import ProductCard from './ProductCard';
import ProductSkeleton from './ProductSkeleton';
import FilterSidebar from './FilterSidebar';
import FilterSheet from './FilterSheet';
import ActiveFilters from './ActiveFilters';
import CatalogToolbar from './CatalogToolbar';
import Pagination from '../ui/Pagination';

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

      <ActiveFilters filters={filters} facets={L.facets} setFilters={setFilters} clearAllFilters={clearAllFilters} hide={hide} className="pt-4" />

      <div className="grid grid-cols-1 lg:grid-cols-[260px_minmax(0,1fr)] gap-8 pt-6">
        <div className="hidden lg:block">
          <FilterSidebar {...panelProps} />
        </div>

        <div className="min-w-0">
          {firstLoad ? (
            <ProductSkeleton count={8} />
          ) : L.error ? (
            <div className="text-center py-14 bg-white rounded-2xl border border-velvet-line p-8 space-y-4 shadow-card" role="alert">
              <p className="text-sm text-red-600">{L.error}</p>
              <button type="button" onClick={L.reload} className="px-6 py-2.5 rounded-lg bg-velvet-purple text-white text-xs font-semibold uppercase tracking-wider">
                Retry Loading
              </button>
            </div>
          ) : L.items.length === 0 ? (
            <div className="text-center py-14 bg-white rounded-2xl border border-velvet-line p-8 space-y-4 shadow-card">
              <div className="w-12 h-12 mx-auto rounded-full bg-velvet-lavender text-velvet-purple flex items-center justify-center">
                <Search className="w-6 h-6" />
              </div>
              <h3 className="font-display text-xl text-velvet-ink">No pieces match{filters.q ? ` “${filters.q}”` : ' your filters'}</h3>
              {L.didYouMean && (
                <p className="text-sm text-velvet-ink">
                  Did you mean{' '}
                  <button type="button" onClick={() => setFilters({ q: L.didYouMean })} className="font-bold text-velvet-purple underline">
                    {L.didYouMean}
                  </button>
                  ?
                </p>
              )}
              <p className="text-xs text-velvet-muted">{emptyHint}</p>
              <div className="flex flex-wrap justify-center gap-3">
                {hasActiveFilters(filters, locked) && (
                  <button type="button" onClick={clearAllFilters} className="px-5 py-2.5 rounded-lg bg-velvet-purple text-white text-xs font-semibold uppercase tracking-wider">
                    Clear All Filters
                  </button>
                )}
                <Link to="/shop" className="px-5 py-2.5 rounded-lg border border-velvet-purple text-velvet-purple text-xs font-semibold uppercase tracking-wider hover:bg-velvet-lavender">
                  Browse everything
                </Link>
              </div>
            </div>
          ) : (
            <div
              className={`transition-opacity ${L.loading ? 'opacity-60' : ''} ${isListView ? 'flex flex-col gap-4' : `grid ${gridClass} gap-3 sm:gap-5`}`}
              aria-busy={L.loading}
            >
              {L.items.map((p) => (
                <ProductCard key={p._id} product={p} compact={isListView} />
              ))}
            </div>
          )}

          {!firstLoad && !L.error && L.total > 0 && (
            <div className="pt-6 mt-10 border-t border-velvet-line/60 text-center">
              <p className="text-xs text-velvet-muted">
                Showing <span className="font-bold text-velvet-ink">{last}</span> of <span className="font-bold text-velvet-ink">{L.total}</span> products
              </p>
              <Pagination currentPage={L.page} totalPages={L.totalPages} onPageChange={goToPage} />
            </div>
          )}
        </div>
      </div>

      <FilterSheet isOpen={sheetOpen} onClose={() => setSheetOpen(false)} resultCount={L.total} {...panelProps} />
    </div>
  );
}
