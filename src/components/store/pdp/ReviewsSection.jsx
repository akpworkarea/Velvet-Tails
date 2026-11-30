// Product customer reviews section with rating breakdown, filter/sort controls, form, and pagination; props: { slug, summary }.
import React, { useState } from 'react';
import { useSelector } from 'react-redux';
import { ChevronDown } from 'lucide-react';
import api from '@/services/api';
import { getReviews } from '@/services/catalogApi';
import useFetch from '@/hooks/useFetch';
import Pagination from '../ui/Pagination';
import SectionHeading from '../ui/SectionHeading';
import InlineAlert from '../ui/InlineAlert';
import RatingSummary from './reviews/RatingSummary';
import ReviewCard from './reviews/ReviewCard';
import ReviewForm from './reviews/ReviewForm';
import Stars from './reviews/Stars';
import { cn } from '@/utils/cn';
import { recipes } from '@/theme/recipes';

export { Stars };

export default function ReviewsSection({ slug, summary }) {
  const authed = useSelector((s) => s.auth.isAuthenticated);
  const [q, setQ] = useState({ page: 1, sort: 'newest', rating: '' });
  const [notice, setNotice] = useState('');
  const [editing, setEditing] = useState(false);

  const list = useFetch(
    () => getReviews(slug, { ...q, rating: q.rating || undefined, limit: 5 }),
    `${slug}:${JSON.stringify(q)}`
  );
  const elig = useFetch(
    async () => (authed ? (await api.get(`/products/${slug}/reviews/eligibility`)).data : null),
    `elig:${slug}:${authed}`
  );
  const existing = useFetch(
    async () => {
      if (elig.data?.reason !== 'already_reviewed') return null;
      const { data } = await api.get('/reviews/mine');
      return data.reviews.find((r) => r.id === elig.data.reviewId) || null;
    },
    `mine:${elig.data?.reviewId || ''}`,
    { enabled: elig.data?.reason === 'already_reviewed' }
  );

  const sum = list.data?.summary || summary;
  const done = (msg) => {
    setEditing(false);
    setNotice(msg);
    list.reload();
    elig.reload();
  };

  return (
    <section
      id="reviews"
      className="pt-12 md:pt-14 border-t-2 border-dashed border-velvet-plum/30 space-y-8"
      aria-labelledby="reviews-h"
    >
      <div id="reviews-h">
        <SectionHeading
          eyebrow="Voices of love"
          title="Loved by"
          accent="Pet Parents"
          align="left"
          className="mb-0 md:mb-0"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <RatingSummary
          slug={slug}
          sum={sum}
          authed={authed}
          elig={elig}
          existing={existing}
          activeRating={q.rating}
          onToggleRating={(n) =>
            setQ((p) => ({ ...p, rating: p.rating === n ? '' : n, page: 1 }))
          }
          onStartEdit={() => setEditing(true)}
        />

        <div className="lg:col-span-8 space-y-5">
          <InlineAlert tone="success" role="status">
            {notice}
          </InlineAlert>

          {editing && (
            <ReviewForm
              slug={slug}
              existing={elig.data?.reason === 'already_reviewed' ? existing.data : null}
              onDone={done}
              onCancel={() => setEditing(false)}
            />
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
            <span className="font-bold text-velvet-plum">
              {q.rating ? `${q.rating}-star reviews` : 'All reviews'}
              {q.rating && (
                <button
                  type="button"
                  onClick={() => setQ((p) => ({ ...p, rating: '', page: 1 }))}
                  className={cn(
                    'ml-2.5 text-velvet-purple font-extrabold underline rounded px-1',
                    recipes.focusRing
                  )}
                >
                  Clear
                </button>
              )}
            </span>

            <label className="flex items-center gap-2">
              <span className="text-xs font-extrabold uppercase tracking-wider text-velvet-muted">
                Sort
              </span>
              <span className="relative inline-flex items-center">
                <select
                  value={q.sort}
                  onChange={(e) => setQ((p) => ({ ...p, sort: e.target.value, page: 1 }))}
                  className={cn(
                    'appearance-none bg-white border-3 border-velvet-plum rounded-full shadow-sticker-sm pl-4 pr-10 min-h-[44px] text-xs font-extrabold text-velvet-plum cursor-pointer hover:bg-velvet-lavender transition-colors',
                    recipes.focusRing
                  )}
                >
                  <option value="newest">Newest</option>
                  <option value="highest">Highest rated</option>
                  <option value="lowest">Lowest rated</option>
                </select>
                <ChevronDown
                  aria-hidden="true"
                  className="w-4 h-4 text-velvet-plum pointer-events-none absolute right-3.5"
                />
              </span>
            </label>
          </div>

          <InlineAlert tone="error">{list.error}</InlineAlert>

          <ul className="space-y-4">
            {(list.data?.items || []).map((r) => (
              <ReviewCard key={r.id} review={r} />
            ))}
          </ul>

          {list.data && list.data.items.length === 0 && !list.loading && (
            <p className="text-sm font-semibold text-velvet-muted">
              No reviews match this filter.
            </p>
          )}

          <Pagination
            currentPage={list.data?.page || 1}
            totalPages={list.data?.totalPages || 1}
            onPageChange={(page) => setQ((p) => ({ ...p, page }))}
          />
        </div>
      </div>
    </section>
  );
}
