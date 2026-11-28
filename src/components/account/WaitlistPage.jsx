import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { errMsg } from '@/services/api';
import usePageTitle from '@/hooks/usePageTitle';
import { formatDate } from '@/utils/formatters';
import { toast } from '@/utils/toast';
import Skeleton from '@/components/store/ui/Skeleton';

export default function WaitlistPage() {
  usePageTitle('Back in stock');
  const [list, setList] = useState(null);
  useEffect(() => { api.get('/waitlist').then(({ data }) => setList(data.items)).catch((e) => { setList([]); toast.error(errMsg(e)); }); }, []);

  const remove = async (id) => {
    try { await api.delete(`/waitlist/${id}`); setList((l) => l.filter((i) => i.id !== id)); } catch (e) { toast.error(errMsg(e)); }
  };

  if (!list) return <Skeleton className="h-40" />;
  return (
    <div className="space-y-6">
      <div><h2 className="font-display font-bold text-xl">Back-in-stock alerts</h2><p className="text-xs text-velvet-muted">We’ll email you the moment these are available again.</p></div>
      {list.length === 0 ? <div className="text-center py-14 bg-white rounded-3xl border border-velvet-line shadow-card text-sm text-velvet-muted">No alerts yet. Use “Notify me” on a sold-out product.</div> : (
        <ul className="space-y-3">
          {list.map((i) => (
            <li key={i.id} className="bg-white border border-velvet-line rounded-2xl shadow-card p-4 flex items-center gap-4">
              <div className="w-14 h-14 rounded-xl overflow-hidden bg-velvet-lavender shrink-0"><img src={i.product?.image || '/logo/215344079_padded_logo.png'} alt="" className="w-full h-full object-cover" /></div>
              <div className="flex-1 min-w-0 text-xs">
                <p className="font-display font-semibold text-sm truncate">{i.product?.title || 'Product no longer available'}</p>
                {i.variantLabel && <p className="text-velvet-muted">{i.variantLabel}</p>}
                <p className="text-velvet-muted">Joined {formatDate(i.joinedAt)}</p>
              </div>
              {i.inStockNow && i.product && <Link to={`/products/${i.product.slug}`} className="px-4 py-2 rounded-lg bg-velvet-purple text-white text-[11px] font-bold uppercase tracking-wider shrink-0">In stock · Buy</Link>}
              <button type="button" onClick={() => remove(i.id)} className="text-xs text-red-600 hover:underline shrink-0">Remove</button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
