// src/components/store/search/SearchPage.jsx – /search?q= (GET /api/products?q=&facets=all)
import React, { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, X } from 'lucide-react';

import usePageTitle from '@/hooks/usePageTitle';
import useFetch from '@/hooks/useFetch';
import { getPopularSearches } from '@/services/catalogApi';
import CatalogListing from '../catalog/CatalogListing';
import Container from '../sections/Container';
import NewsletterStrip from '../ui/NewsletterStrip';

function SearchForm({ q, onSubmit }) {
  const [draft, setDraft] = useState(q);
  const submit = (e) => {
    e.preventDefault();
    onSubmit(draft.trim());
  };
  return (
    <form onSubmit={submit} role="search" className="relative max-w-xl mx-auto flex items-center">
      <Search className="w-4 h-4 absolute left-4 text-velvet-muted pointer-events-none" />
      <input
        type="search"
        value={draft}
        maxLength={100}
        onChange={(e) => setDraft(e.target.value)}
        placeholder="Search collars, treats, beds, bowls…"
        aria-label="Search products"
        className="w-full pl-11 pr-24 py-3.5 rounded-xl border border-velvet-line bg-white text-base sm:text-sm focus:outline-none focus:border-velvet-purple focus:ring-2 focus:ring-velvet-purple/20"
      />
      {draft && (
        <button type="button" aria-label="Clear search" onClick={() => { setDraft(''); onSubmit(''); }} className="absolute right-[5.25rem] p-1 text-velvet-muted hover:text-velvet-ink">
          <X className="w-4 h-4" />
        </button>
      )}
      <button type="submit" className="absolute right-1.5 px-4 py-2 rounded-lg bg-velvet-purple hover:bg-velvet-purple-dark text-white text-[11px] font-bold uppercase tracking-wider">
        Search
      </button>
    </form>
  );
}

export default function SearchPage() {
  const [params, setParams] = useSearchParams();
  const q = (params.get('q') || '').trim();
  usePageTitle(q ? `Search: ${q}` : 'Search');

  const popular = useFetch(() => getPopularSearches(8), 'popular');
  const terms = popular.data?.terms || [];

  const go = (term) => setParams({ q: term });

  return (
    <div className="space-y-8 py-6 font-body text-velvet-ink">
      <Container className="space-y-6">
        <nav className="text-xs text-velvet-muted flex items-center gap-2" aria-label="Breadcrumb">
          <Link to="/" className="hover:text-velvet-purple">Home</Link>
          <span>/</span>
          <span className="text-velvet-ink font-semibold">Search</span>
        </nav>

        <div className="bg-gradient-to-br from-velvet-lavender/60 via-white to-velvet-cream/60 border border-velvet-line rounded-3xl p-6 sm:p-10 text-center space-y-5 shadow-card">
          <p className="text-[10px] font-bold uppercase tracking-widest text-velvet-golden-dark">Search the atelier</p>
          <h1 className="text-3xl sm:text-4xl font-display">
            {q ? (
              <>
                Results for <span className="font-accent italic text-velvet-purple">“{q}”</span>
              </>
            ) : (
              <>
                What is your companion <span className="font-accent italic text-velvet-purple">looking for?</span>
              </>
            )}
          </h1>

          <SearchForm key={q} q={q} onSubmit={(next) => setParams(next ? { q: next } : {})} />

          {terms.length > 0 && (
            <div className="flex flex-wrap items-center justify-center gap-2 text-xs text-velvet-muted">
              <span>Popular:</span>
              {terms.map((t) => (
                <button key={t} type="button" onClick={() => go(t)} className="px-3 py-1 rounded-full bg-white border border-velvet-line text-velvet-ink hover:border-velvet-purple hover:text-velvet-purple transition-colors">
                  {t}
                </button>
              ))}
            </div>
          )}
        </div>
      </Container>

      <Container>
        {q ? (
          <CatalogListing key={q} noun="results" emptyHint="Check the spelling, try a more general word, or browse a category." />
        ) : (
          <div className="text-center py-14 bg-white rounded-3xl border border-velvet-line shadow-card text-sm text-velvet-muted">
            Type something above, or{' '}
            <Link to="/shop" className="font-bold text-velvet-purple hover:underline">
              browse everything
            </Link>
            .
          </div>
        )}
      </Container>

      <NewsletterStrip />
    </div>
  );
}
