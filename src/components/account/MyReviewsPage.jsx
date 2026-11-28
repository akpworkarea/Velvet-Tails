import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { errMsg } from '@/services/api';
import usePageTitle from '@/hooks/usePageTitle';
import { Stars } from '@/components/store/pdp/ReviewsSection';
import { formatDate } from '@/utils/formatters';
import { toast } from '@/utils/toast';
import Skeleton from '@/components/store/ui/Skeleton';

const STATUS = { approved: ['Published', 'bg-emerald-50 text-emerald-700 border-emerald-200'], pending: ['Awaiting approval', 'bg-amber-50 text-amber-800 border-amber-200'], rejected: ['Not published', 'bg-red-50 text-red-700 border-red-200'] };

export default function MyReviewsPage() {
  usePageTitle('My reviews');
  const [list, setList] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => { api.get('/reviews/mine').then(({ data }) => setList(data.reviews)).catch((e) => { setList([]); setError(errMsg(e)); }); }, []);

  const remove = async (id) => {
    if (!window.confirm('Delete this review?')) return;
    try { await api.delete(`/reviews/${id}`); setList((l) => l.filter((r) => r.id !== id)); toast.success('Review deleted'); } catch (e) { toast.error(errMsg(e)); }
  };

  if (!list) return <Skeleton className="h-40" />;
  return (
    <div className="space-y-6">
      <h2 className="font-display font-bold text-xl">My reviews</h2>
      {error && <p role="alert" className="text-xs text-red-600">{error}</p>}
      {list.length === 0 ? <div className="text-center py-14 bg-white rounded-3xl border border-velvet-line shadow-card text-sm text-velvet-muted">You haven’t reviewed anything yet. Reviews can be written from a product page once your order is delivered.</div> : (
        <ul className="space-y-4">
          {list.map((r) => {
            const [label, cls] = STATUS[r.status] || STATUS.pending;
            return (
              <li key={r.id} className="bg-white border border-velvet-line rounded-2xl shadow-card p-5 flex gap-4">
                {r.product && <Link to={`/products/${r.product.slug}`} className="w-16 h-16 rounded-xl overflow-hidden bg-velvet-lavender shrink-0"><img src={r.product.image || '/logo/215344079_padded_logo.png'} alt="" className="w-full h-full object-cover" /></Link>}
                <div className="flex-1 min-w-0 space-y-1.5 text-xs">
                  <div className="flex items-center justify-between gap-2 flex-wrap"><Stars value={r.rating} /><span className={`px-2 py-0.5 rounded-full border text-[10px] font-bold ${cls}`}>{label}</span></div>
                  {r.product && <Link to={`/products/${r.product.slug}`} className="font-display font-semibold text-sm hover:text-velvet-purple block">{r.product.title}</Link>}
                  {r.title && <p className="font-semibold">{r.title}</p>}
                  <p className="text-velvet-muted whitespace-pre-line">{r.body}</p>
                  <div className="flex items-center gap-4 pt-1 text-velvet-muted"><span>{formatDate(r.createdAt)}</span>
                    {r.product && <Link to={`/products/${r.product.slug}#reviews`} className="text-velvet-purple font-semibold hover:underline">Edit</Link>}
                    <button type="button" onClick={() => remove(r.id)} className="text-red-600 hover:underline">Delete</button></div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
