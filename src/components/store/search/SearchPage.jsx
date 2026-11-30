// src/components/store/search/SearchPage.jsx – /search?q= (GET /api/products?q=&facets=all) in Tag Shop style.
import React, { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, X } from 'lucide-react';

import usePageTitle from '@/hooks/usePageTitle';
import useFetch from '@/hooks/useFetch';
import { getPopularSearches } from '@/services/catalogApi';
import { cn } from '@/utils/cn';
import { recipes } from '@/theme/recipes';

import CatalogListing from '../catalog/CatalogListing';
import Container from '../sections/Container';
import Breadcrumbs from '../ui/Breadcrumbs';
import StickerCard from '../ui/StickerCard';
import NewsletterStrip from '../ui/NewsletterStrip';
import Reveal from '../ui/Reveal';

function SearchForm({ q, onSubmit }) {
  const [draft, setDraft] = useState(q);
  const submit = (e) => {
    e.preventDefault();
    onSubmit(draft.trim());
  };

  return (
    <form onSubmit={submit} role="search" className="relative max-w-[580px] mx-auto flex items-center">
      <Search className="w-5 h-5 absolute left-[18px] text-velvet-plum pointer-events-none" />
      <input
        type="search"
        value={draft}
        maxLength={100}
        onChange={(e) => setDraft(e.target.value)}
        placeholder="Search collars, treats, beds, bowls…"
        aria-label="Search products"
        className={cn(
          'w-full h-[54px] md:h-[58px] pl-[52px] pr-[144px] rounded-full border-3 border-velvet-plum bg-white shadow-sticker-sm text-base text-velvet-plum placeholder:text-velvet-muted',
          recipes.focusRing
        )}
      />
      {draft && (
        <button
          type="button"
          aria-label="Clear search"
          onClick={() => {
            setDraft('');
            onSubmit('');
          }}
          className={cn(
            'absolute right-[104px] w-11 h-11 flex items-center justify-center rounded-full text-velvet-muted hover:text-velvet-plum transition-colors',
            recipes.focusRing
          )}
        >
          <X className="w-4 h-4" />
        </button>
      )}
      <button
        type="submit"
        className={cn(
          'absolute right-1.5 h-11 min-h-[44px] px-5 rounded-full bg-velvet-purple hover:bg-velvet-purple-dark text-white border-2 border-velvet-plum text-xs font-extrabold uppercase tracking-wider transition-colors',
          recipes.focusRing
        )}
      >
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
    <div className="space-y-14 md:space-y-[72px] lg:space-y-[88px] py-4 md:py-6 font-body text-velvet-ink text-base md:text-[17px] leading-[1.6] overflow-x-clip">
      <Container>
        <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Search' }]} />

        <StickerCard
          fill="lavenderDeep"
          shadow="lg"
          className="rounded-[36px] p-6 py-7 md:py-11 md:px-8 text-center space-y-5"
        >
          <p className={recipes.eyebrow}>Search the atelier</p>
          <h1 className="font-display font-semibold text-velvet-plum leading-[1.08] text-[34px] md:text-[42px] lg:text-[52px]">
            {q ? (
              <>
                Results for{' '}
                <span className="inline-block bg-velvet-golden text-velvet-plum px-3 py-0.5 rounded-2xl border-2 border-velvet-plum -rotate-1">
                  “{q}”
                </span>
              </>
            ) : (
              <>
                What is your companion{' '}
                <span className="inline-block bg-velvet-golden text-velvet-plum px-3 py-0.5 rounded-2xl border-2 border-velvet-plum -rotate-1">
                  looking for?
                </span>
              </>
            )}
          </h1>

          <SearchForm key={q} q={q} onSubmit={(next) => setParams(next ? { q: next } : {})} />

          {terms.length > 0 && (
            <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
              <span className="text-xs font-extrabold uppercase tracking-wider text-velvet-plum">
                Popular:
              </span>
              {terms.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => go(t)}
                  className={cn(
                    'inline-flex items-center min-h-[44px] px-4 py-2 rounded-full bg-white border-2 border-velvet-plum shadow-sticker-sm text-xs font-extrabold text-velvet-plum hover:bg-velvet-golden transition-colors',
                    recipes.stickerInteractive,
                    recipes.focusRing
                  )}
                >
                  {t}
                </button>
              ))}
            </div>
          )}
        </StickerCard>
      </Container>

      <Container>
        {q ? (
          <CatalogListing
            key={q}
            noun="results"
            emptyHint="Check the spelling, try a more general word, or browse a category."
          />
        ) : (
          <StickerCard
            fill="white"
            shadow="sm"
            className="text-center py-12 px-6 text-base text-velvet-muted"
          >
            Type something above, or{' '}
            <Link
              to="/shop"
              className={cn(
                'inline-flex items-center min-h-[44px] font-extrabold text-velvet-purple underline underline-offset-4 decoration-2 hover:text-velvet-plum transition-colors rounded px-1',
                recipes.focusRing
              )}
            >
              browse everything
            </Link>
            .
          </StickerCard>
        )}
      </Container>

      <Reveal>
        <NewsletterStrip />
      </Reveal>
    </div>
  );
}
