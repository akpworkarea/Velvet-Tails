// Ratings summary + review list + write/edit form (guide §6.4, §8.6)
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { Star, BadgeCheck } from 'lucide-react';
import api, { errMsg } from '@/services/api';
import { getReviews } from '@/services/catalogApi';
import useFetch from '@/hooks/useFetch';
import Pagination from '../ui/Pagination';
import { formatDate } from '@/utils/formatters';

export const Stars = ({ value, size = 'w-4 h-4' }) => (
  <span className="inline-flex gap-0.5 text-velvet-golden" aria-label={`${value} out of 5`}>
    {[1, 2, 3, 4, 5].map((i) => <Star key={i} className={`${size} ${i <= Math.round(value) ? 'fill-current' : 'opacity-25 fill-current'}`} />)}
  </span>
);

function ReviewForm({ slug, existing, onDone, onCancel }) {
  const [f, setF] = useState({ rating: existing?.rating || 0, title: existing?.title || '', body: existing?.body || '', petName: existing?.petName || '', petBreed: existing?.petBreed || '' });
  const [state, setState] = useState({ busy: false, error: '' });
  const set = (k) => (e) => setF((p) => ({ ...p, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    if (!f.rating) return setState({ busy: false, error: 'Please choose a star rating.' });
    if (f.body.trim().length < 10) return setState({ busy: false, error: 'Please write at least 10 characters.' });
    setState({ busy: true, error: '' });
    try {
      const payload = { rating: f.rating, body: f.body.trim(), title: f.title.trim(), petName: f.petName.trim(), petBreed: f.petBreed.trim() };
      const { data } = existing ? await api.put(`/reviews/${existing.id}`, payload) : await api.post(`/products/${slug}/reviews`, payload);
      onDone(data.message || (data.status === 'pending' ? 'Thank you! Your review will appear once it has been approved.' : 'Thank you for your review!'));
    } catch (err) {
      setState({ busy: false, error: errMsg(err) });
    }
  };

  const input = 'w-full px-3.5 py-3 sm:py-2.5 text-base sm:text-sm rounded-lg bg-white border border-velvet-line focus:outline-none focus:border-velvet-purple focus:ring-2 focus:ring-velvet-purple/20';
  return (
    <form onSubmit={submit} className="bg-white border border-velvet-line rounded-3xl shadow-card p-6 space-y-4">
      <h4 className="font-display font-bold text-lg">{existing ? 'Edit your review' : 'Write a review'}</h4>
      <div role="radiogroup" aria-label="Rating" className="flex gap-1">
        {[1, 2, 3, 4, 5].map((i) => (
          <button key={i} type="button" role="radio" aria-checked={f.rating === i} aria-label={`${i} star${i > 1 ? 's' : ''}`} onClick={() => setF((p) => ({ ...p, rating: i }))} className="p-1">
            <Star className={`w-7 h-7 text-velvet-golden ${i <= f.rating ? 'fill-current' : ''}`} />
          </button>
        ))}
      </div>
      <input className={input} placeholder="Headline (optional)" maxLength={100} value={f.title} onChange={set('title')} />
      <textarea className={input} rows={4} placeholder="Tell other pet parents what you think (min 10 characters)" maxLength={2000} value={f.body} onChange={set('body')} required />
      <div className="grid sm:grid-cols-2 gap-3">
        <input className={input} placeholder="Pet’s name (optional)" maxLength={40} value={f.petName} onChange={set('petName')} />
        <input className={input} placeholder="Breed (optional)" maxLength={60} value={f.petBreed} onChange={set('petBreed')} />
      </div>
      {state.error && <p role="alert" className="text-xs text-red-600">{state.error}</p>}
      <div className="flex gap-3">
        <button type="submit" disabled={state.busy} className="px-6 py-3 rounded-lg bg-velvet-purple hover:bg-velvet-purple-dark text-white text-xs font-bold uppercase tracking-wider disabled:opacity-50">
          {state.busy ? 'Saving…' : existing ? 'Save changes' : 'Submit review'}
        </button>
        <button type="button" onClick={onCancel} className="px-6 py-3 rounded-lg border border-velvet-line text-xs font-bold uppercase tracking-wider text-velvet-muted hover:text-velvet-ink">Cancel</button>
      </div>
    </form>
  );
}

export default function ReviewsSection({ slug, summary }) {
  const authed = useSelector((s) => s.auth.isAuthenticated);
  const [q, setQ] = useState({ page: 1, sort: 'newest', rating: '' });
  const [notice, setNotice] = useState('');
  const [editing, setEditing] = useState(false);

  const list = useFetch(() => getReviews(slug, { ...q, rating: q.rating || undefined, limit: 5 }), `${slug}:${JSON.stringify(q)}`);
  const elig = useFetch(async () => (authed ? (await api.get(`/products/${slug}/reviews/eligibility`)).data : null), `elig:${slug}:${authed}`);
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
  const done = (msg) => { setEditing(false); setNotice(msg); list.reload(); elig.reload(); };

  return (
    <section id="reviews" className="pt-16 border-t border-velvet-line space-y-8" aria-labelledby="reviews-h">
      <div>
        <p className="text-[10px] font-bold uppercase tracking-widest text-velvet-golden-dark">Voices of love</p>
        <h2 id="reviews-h" className="font-display font-bold text-2xl sm:text-3xl">Loved by <span className="font-accent italic font-medium text-velvet-purple">Pet Parents</span></h2>
      </div>

      <div className="grid lg:grid-cols-12 gap-8">
        <div className="lg:col-span-4 bg-white border border-velvet-line rounded-3xl shadow-card p-6 space-y-4 self-start">
          {sum?.count > 0 ? (
            <>
              <div className="flex items-end gap-3">
                <span className="font-display font-bold text-5xl text-velvet-ink">{sum.average.toFixed(1)}</span>
                <div className="pb-1.5 space-y-1"><Stars value={sum.average} /><p className="text-[11px] text-velvet-muted">{sum.count} review{sum.count > 1 ? 's' : ''}</p></div>
              </div>
              <ul className="space-y-1.5">
                {[5, 4, 3, 2, 1].map((n) => (
                  <li key={n}>
                    <button type="button" onClick={() => setQ((p) => ({ ...p, rating: p.rating === String(n) ? '' : String(n), page: 1 }))} aria-pressed={q.rating === String(n)} className="w-full flex items-center gap-2 text-[11px] group">
                      <span className="w-6 text-velvet-muted">{n}★</span>
                      <span className="flex-1 h-2 rounded-full bg-velvet-lavender overflow-hidden"><span className={`block h-full rounded-full ${q.rating === String(n) ? 'bg-velvet-purple' : 'bg-velvet-golden'}`} style={{ width: `${sum.breakdown?.[n]?.percent || 0}%` }} /></span>
                      <span className="w-8 text-right text-velvet-muted">{sum.breakdown?.[n]?.count || 0}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <p className="text-sm text-velvet-muted">No reviews yet. Be the first to share your experience.</p>
          )}

          {!authed ? (
            <Link to="/login" state={{ from: { pathname: `/products/${slug}`, search: '' } }} className="block text-center py-3 rounded-lg border border-velvet-purple text-velvet-purple text-xs font-bold uppercase tracking-wider hover:bg-velvet-lavender">Sign in to review</Link>
          ) : elig.data?.canReview ? (
            <button type="button" onClick={() => setEditing(true)} className="w-full py-3 rounded-lg bg-velvet-purple hover:bg-velvet-purple-dark text-white text-xs font-bold uppercase tracking-wider">Write a review</button>
          ) : elig.data?.reason === 'already_reviewed' ? (
            <button type="button" onClick={() => setEditing(true)} disabled={!existing.data} className="w-full py-3 rounded-lg border border-velvet-purple text-velvet-purple text-xs font-bold uppercase tracking-wider hover:bg-velvet-lavender disabled:opacity-50">Edit your review{elig.data.status === 'pending' ? ' (awaiting approval)' : ''}</button>
          ) : elig.data?.reason === 'not_purchased' ? (
            <p className="text-[11px] text-velvet-muted text-center">Only buyers who received this product can review it.</p>
          ) : null}
        </div>

        <div className="lg:col-span-8 space-y-5">
          {notice && <div role="status" className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900">{notice}</div>}
          {editing && <ReviewForm slug={slug} existing={elig.data?.reason === 'already_reviewed' ? existing.data : null} onDone={done} onCancel={() => setEditing(false)} />}

          <div className="flex items-center justify-between text-xs">
            <span className="text-velvet-muted">{q.rating ? `${q.rating}-star reviews` : 'All reviews'}{q.rating && <button type="button" onClick={() => setQ((p) => ({ ...p, rating: '', page: 1 }))} className="ml-2 text-velvet-purple font-semibold hover:underline">Clear</button>}</span>
            <label className="flex items-center gap-2"><span className="text-velvet-muted">Sort</span>
              <select value={q.sort} onChange={(e) => setQ((p) => ({ ...p, sort: e.target.value, page: 1 }))} className="bg-white border border-velvet-line rounded-lg px-3 py-1.5 font-semibold">
                <option value="newest">Newest</option><option value="highest">Highest rated</option><option value="lowest">Lowest rated</option>
              </select>
            </label>
          </div>

          {list.error && <p role="alert" className="text-xs text-red-600">{list.error}</p>}
          <ul className="space-y-4">
            {(list.data?.items || []).map((r) => (
              <li key={r.id} className="bg-white border border-velvet-line rounded-3xl shadow-card p-6 space-y-3">
                <div className="flex items-center justify-between gap-3"><Stars value={r.rating} />{r.verified && <span className="inline-flex items-center gap-1 text-[10px] uppercase font-bold text-emerald-700"><BadgeCheck className="w-3.5 h-3.5" /> Verified buyer</span>}</div>
                {r.title && <h4 className="font-display font-semibold text-velvet-ink">{r.title}</h4>}
                <p className="text-sm text-velvet-muted leading-relaxed whitespace-pre-line">{r.body}</p>
                <div className="flex items-center gap-3 pt-3 border-t border-velvet-line">
                  <span className="w-9 h-9 rounded-full bg-velvet-lavender text-velvet-purple flex items-center justify-center font-bold text-xs">{r.initials}</span>
                  <div className="min-w-0 text-xs"><p className="font-semibold text-velvet-ink">{r.name}</p><p className="text-[11px] text-velvet-muted truncate">{[r.petName, r.petBreed, r.variantLabel].filter(Boolean).join(' · ')}</p></div>
                  <span className="ml-auto text-[11px] text-velvet-muted">{formatDate(r.createdAt)}</span>
                </div>
              </li>
            ))}
          </ul>
          {list.data && list.data.items.length === 0 && !list.loading && <p className="text-sm text-velvet-muted">No reviews match this filter.</p>}
          <Pagination currentPage={list.data?.page || 1} totalPages={list.data?.totalPages || 1} onPageChange={(page) => setQ((p) => ({ ...p, page }))} />
        </div>
      </div>
    </section>
  );
}
