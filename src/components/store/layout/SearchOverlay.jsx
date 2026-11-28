// Type-ahead search (GET /api/search/suggest, debounced; empty → popular terms)
import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Search, X, ArrowRight, PawPrint } from 'lucide-react';
import useFetch from '@/hooks/useFetch';
import { getSuggestions, getPopularSearches } from '@/services/catalogApi';
import { formatPrice } from '@/utils/formatters';
import { cn } from '@/utils/cn';
import { recipes } from '@/theme/recipes';

const matchLink = (m) => (m.type === 'collection' ? `/collections/${m.slug}` : m.type === 'pet' ? `/${m.slug}` : `/${m.pet}/${m.slug}`);

export default function SearchOverlay({ isOpen, onClose }) {
  const [query, setQuery] = useState('');
  const [debounced, setDebounced] = useState('');
  const inputRef = useRef(null);
  const navigate = useNavigate();

  const close = () => {
    setQuery('');
    onClose();
  };

  useEffect(() => {
    if (isOpen) setTimeout(() => inputRef.current?.focus(), 50);
  }, [isOpen]);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(query.trim()), 250);
    return () => clearTimeout(t);
  }, [query]);
  useEffect(() => {
    if (!isOpen) return undefined;
    const onKey = (e) => e.key === 'Escape' && close();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const popular = useFetch(() => getPopularSearches(8), 'popular', { enabled: isOpen });
  const enough = debounced.length >= 2;
  const sug = useFetch((signal) => getSuggestions(debounced, 5, signal), `s:${debounced}`, { enabled: isOpen && enough, keepPrevious: false });

  if (!isOpen) return null;
  const go = (q) => {
    navigate(`/search?q=${encodeURIComponent(q)}`);
    close();
  };
  const results = enough ? sug.data : null;

  return (
    <div
      className="fixed inset-0 z-50 bg-velvet-plum/70 flex items-start justify-center pt-6 sm:pt-20 px-4 animate-fadeIn"
      role="dialog"
      aria-modal="true"
      aria-label="Search"
    >
      <div className="bg-white rounded-card shadow-sticker-lg w-full max-w-2xl border-3 border-velvet-plum p-5 sm:p-6 max-h-[85vh] overflow-y-auto">
        <div className="flex items-center justify-between pb-4 border-b-2 border-velvet-line">
          <span className="font-display font-semibold text-base text-velvet-plum">
            Search The Velvet Tails
          </span>
          <button
            type="button"
            onClick={close}
            className={cn(
              'w-11 h-11 min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-full border-2 border-velvet-plum text-velvet-plum hover:bg-velvet-lavender',
              recipes.focusRing
            )}
            aria-label="Close search"
          >
            <X className="w-5 h-5" />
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
          <div className="flex items-center gap-3 flex-1 min-h-[48px] px-4 rounded-full border-3 border-velvet-plum bg-velvet-page">
            <Search className="w-5 h-5 text-velvet-purple shrink-0" />
            <input
              ref={inputRef}
              type="search"
              value={query}
              maxLength={100}
              onChange={(e) => setQuery(e.target.value)}
              aria-label="Search products"
              placeholder="Search collars, harnesses, treats, beds…"
              className="w-full text-sm sm:text-base text-velvet-ink placeholder:text-velvet-muted focus:outline-none bg-transparent"
            />
          </div>
          <button
            type="submit"
            className={cn(
              'min-h-[48px] bg-velvet-purple hover:bg-velvet-purple-dark text-white border-3 border-velvet-plum shadow-sticker-sm text-xs font-extrabold uppercase tracking-wider px-6 py-2.5 rounded-full shrink-0',
              recipes.stickerInteractive,
              recipes.focusRing
            )}
          >
            Search
          </button>
        </form>

        {!enough && popular.data?.terms?.length > 0 && (
          <div className="mt-4 pt-3 border-t-2 border-velvet-line flex flex-wrap items-center gap-2 text-xs text-velvet-muted">
            <span className="font-bold">Popular:</span>
            {popular.data.terms.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => go(t)}
                className={cn(
                  'min-h-[36px] px-3.5 py-1 rounded-full bg-velvet-lavender border-2 border-velvet-plum text-xs font-bold text-velvet-plum hover:bg-velvet-golden transition-colors',
                  recipes.focusRing
                )}
              >
                {t}
              </button>
            ))}
          </div>
        )}

        {enough && (
          <div className="mt-4 pt-3 border-t-2 border-velvet-line space-y-4" aria-live="polite">
            {sug.loading && !results && <p className="text-xs text-velvet-muted">Searching…</p>}
            {results?.matches?.length > 0 && (
              <ul className="flex flex-wrap gap-2">
                {results.matches.map((m) => (
                  <li key={`${m.type}-${m.slug}`}>
                    <Link
                      to={matchLink(m)}
                      onClick={close}
                      className="inline-block px-3.5 py-1.5 rounded-full bg-velvet-lavender border-2 border-velvet-plum text-xs font-extrabold text-velvet-plum hover:bg-velvet-golden"
                    >
                      {m.label}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
            {results?.products?.length > 0 && (
              <ul className="divide-y divide-velvet-line">
                {results.products.map((p) => (
                  <li key={p._id}>
                    <Link
                      to={`/products/${p.slug}`}
                      onClick={close}
                      className="flex items-center gap-3 py-2.5 hover:bg-velvet-page rounded-2xl px-2"
                    >
                      <span className="w-12 h-12 rounded-xl border-2 border-velvet-plum bg-velvet-lavender overflow-hidden shrink-0 flex items-center justify-center">
                        {p.image ? (
                          <img src={p.image} alt="" className="w-full h-full object-cover" />
                        ) : (
                          <PawPrint className="w-5 h-5 text-velvet-purple/45" />
                        )}
                      </span>
                      <span className="flex-1 min-w-0">
                        <span className="block text-sm font-display font-semibold text-velvet-plum truncate">{p.title}</span>
                        <span className="block text-xs text-velvet-muted">
                          {p.petType?.name} · {p.category?.name}
                        </span>
                      </span>
                      <span className="text-sm font-display font-semibold text-velvet-purple shrink-0">
                        {formatPrice(p.price)}
                        {!p.inStock && <span className="block text-xs text-velvet-muted font-normal text-right">Sold out</span>}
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
              className="inline-flex items-center gap-1.5 text-xs font-extrabold text-velvet-purple hover:underline"
            >
              See all results for “{debounced}” <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
