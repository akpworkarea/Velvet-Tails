// Type-ahead search dialog (GET /api/search/suggest, debounced; empty -> popular terms); props: { isOpen, onClose }.
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Search, X, ArrowRight } from 'lucide-react';
import useFetch from '@/hooks/useFetch';
import { getSuggestions, getPopularSearches } from '@/services/catalogApi';
import { formatPrice } from '@/utils/formatters';
import { cn } from '@/utils/cn';
import { recipes } from '@/theme/recipes';
import Overlay from '@/components/store/ui/Overlay';
import Button from '@/components/store/ui/Button';

const matchLink = (m) => (m.type === 'collection' ? `/collections/${m.slug}` : m.type === 'pet' ? `/${m.slug}` : `/${m.pet}/${m.slug}`);
const FALLBACK_THUMB = '/logo/215344079_padded_logo.png';

export default function SearchOverlay({ isOpen, onClose }) {
  const [query, setQuery] = useState('');
  const [debounced, setDebounced] = useState('');
  const inputRef = useRef(null);
  const navigate = useNavigate();

  const close = useCallback(() => {
    setQuery('');
    onClose();
  }, [onClose]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const t = setTimeout(() => inputRef.current?.focus(), 50);
    return () => clearTimeout(t);
  }, [isOpen]);

  useEffect(() => {
    const t = setTimeout(() => setDebounced(query.trim()), 250);
    return () => clearTimeout(t);
  }, [query]);

  const popular = useFetch(() => getPopularSearches(8), 'popular', { enabled: isOpen });
  const enough = debounced.length >= 2;
  const sug = useFetch((signal) => getSuggestions(debounced, 5, signal), `s:${debounced}`, { enabled: isOpen && enough, keepPrevious: false });

  const go = (q) => {
    navigate(`/search?q=${encodeURIComponent(q)}`);
    close();
  };
  const results = enough ? sug.data : null;

  return (
    <Overlay isOpen={isOpen} onClose={close} placement="top" label="Search">
      <div className="relative z-10 w-full max-w-[672px] bg-white rounded-[22px] md:rounded-[28px] shadow-sticker md:shadow-sticker-lg border-3 border-velvet-plum p-[22px] max-h-[85dvh] overflow-y-auto font-body motion-safe:animate-fadeIn motion-reduce:animate-none">
        <div className="flex items-center justify-between pb-4 border-b-2 border-dashed border-velvet-lavender-deep">
          <span className="font-display font-semibold text-lg text-velvet-plum">
            Search The Velvet Tails
          </span>
          <button
            type="button"
            onClick={close}
            className={cn(
              'w-11 h-11 min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-full border-3 border-velvet-plum text-velvet-plum hover:bg-velvet-lavender transition-colors',
              recipes.focusRing
            )}
            aria-label="Close search"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (query.trim()) go(query.trim());
          }}
          role="search"
          className="mt-4 flex flex-col sm:flex-row items-stretch sm:items-center gap-3"
        >
          <div className="relative flex-1">
            <Search
              className="w-5 h-5 text-velvet-muted absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              ref={inputRef}
              type="search"
              value={query}
              maxLength={100}
              onChange={(e) => setQuery(e.target.value)}
              aria-label="Search products"
              placeholder="Search collars, harnesses, treats, beds…"
              className={cn(
                'w-full min-h-[54px] pl-12 pr-5 rounded-full border-3 border-velvet-plum bg-velvet-page text-base text-velvet-ink placeholder:text-velvet-muted',
                recipes.focusRing
              )}
            />
          </div>
          <Button type="submit" className="min-h-[54px] px-7 shrink-0">
            Search
          </Button>
        </form>

        {!enough && popular.data?.terms?.length > 0 && (
          <div className="mt-4 pt-3.5 border-t-2 border-dashed border-velvet-lavender-deep flex flex-wrap items-center gap-2 text-xs text-velvet-muted">
            <span className="font-bold">Popular:</span>
            {popular.data.terms.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => go(t)}
                className={cn(
                  'min-h-[36px] px-3.5 py-1.5 rounded-full bg-velvet-lavender border-2 border-velvet-plum text-xs font-bold text-velvet-plum hover:bg-velvet-golden transition-colors',
                  recipes.focusRing
                )}
              >
                {t}
              </button>
            ))}
          </div>
        )}

        {enough && (
          <div className="mt-4 pt-3.5 border-t-2 border-dashed border-velvet-lavender-deep space-y-4" aria-live="polite">
            {sug.loading && !results && <p className="text-xs text-velvet-muted">Searching…</p>}
            {results?.matches?.length > 0 && (
              <ul className="flex flex-wrap gap-2">
                {results.matches.map((m) => (
                  <li key={`${m.type}-${m.slug}`}>
                    <Link
                      to={matchLink(m)}
                      onClick={close}
                      className={cn(
                        'inline-flex items-center min-h-[36px] px-3.5 py-1.5 rounded-full bg-velvet-lavender border-2 border-velvet-plum text-xs font-extrabold text-velvet-plum hover:bg-velvet-golden transition-colors',
                        recipes.focusRing
                      )}
                    >
                      {m.label}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
            {results?.products?.length > 0 && (
              <ul className="divide-y divide-velvet-lavender-deep">
                {results.products.map((p) => (
                  <li key={p._id}>
                    <Link
                      to={`/products/${p.slug}`}
                      onClick={close}
                      className={cn(
                        'flex items-center gap-3 py-2.5 hover:bg-velvet-page rounded-2xl px-2 transition-colors',
                        recipes.focusRing
                      )}
                    >
                      <span className="w-[52px] h-[52px] rounded-xl border-2 border-velvet-plum bg-velvet-lavender overflow-hidden shrink-0 flex items-center justify-center">
                        <img
                          src={p.image || FALLBACK_THUMB}
                          alt=""
                          onError={(e) => {
                            e.currentTarget.onerror = null;
                            e.currentTarget.src = FALLBACK_THUMB;
                          }}
                          className="w-full h-full object-cover"
                        />
                      </span>
                      <span className="flex-1 min-w-0">
                        <span className="block text-sm font-display font-semibold text-velvet-plum truncate">
                          {p.title}
                        </span>
                        <span className="block text-xs text-velvet-muted">
                          {p.petType?.name} · {p.category?.name}
                        </span>
                      </span>
                      <span className="text-sm font-display font-semibold text-velvet-purple shrink-0 text-right">
                        {formatPrice(p.price)}
                        {!p.inStock && (
                          <span className="block text-xs font-body font-semibold text-velvet-muted">
                            Sold out
                          </span>
                        )}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
            {results && !results.products.length && !results.matches.length && (
              <p className="text-xs text-velvet-muted">No quick matches. Press Enter to search everything.</p>
            )}
            <button
              type="button"
              onClick={() => go(debounced)}
              className={cn(
                'min-h-[44px] inline-flex items-center gap-1.5 text-sm font-extrabold text-velvet-purple underline underline-offset-4 hover:text-velvet-plum rounded',
                recipes.focusRing
              )}
            >
              See all results for “{debounced}” <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
    </Overlay>
  );
}
