// Review moderation – guide §9.13
import React, { useState } from 'react';
import { Check, X, Trash2 } from 'lucide-react';
import api, { errMsg } from '@/services/api';
import useFetch from '@/hooks/useFetch';
import usePageTitle from '@/hooks/usePageTitle';
import { formatDate } from '@/utils/formatters';
import { toast } from '@/utils/toast';
import { Stars } from '@/components/store/pdp/ReviewsSection';
import { PageHeader, Card, Btn, Spinner, Alert, Pager, StatusPill } from './ui/kit';

const TABS = ['pending', 'approved', 'rejected'];

export default function AdminReviews() {
  usePageTitle('Reviews · Admin');
  const [status, setStatus] = useState('pending');
  const [page, setPage] = useState(1);
  const { data, loading, error, reload } = useFetch(async () => (await api.get('/admin/reviews', { params: { status, page, limit: 20 } })).data, `rev:${status}:${page}`);
  const act = async (fn, ok) => { try { await fn(); toast.success(ok); reload(); } catch (e) { toast.error(errMsg(e)); } };

  return (
    <>
      <PageHeader title="Review" accent="moderation">Product ratings update automatically after each decision.</PageHeader>
      <div className="flex gap-2 mb-5" role="tablist">{TABS.map((t) => <button key={t} role="tab" aria-selected={t === status} type="button" onClick={() => { setStatus(t); setPage(1); }} className={`px-4 py-2 rounded-full text-xs font-semibold capitalize border ${t === status ? 'bg-velvet-purple text-white border-velvet-purple' : 'bg-white border-velvet-line hover:border-velvet-purple'}`}>{t}{t === 'pending' && data?.pendingCount > 0 ? ` (${data.pendingCount})` : ''}</button>)}</div>
      {error && <Alert>{error}</Alert>}
      {loading && !data ? <Spinner /> : (
        <div className="space-y-3">
          {(data?.reviews || []).map((r) => (
            <Card key={r.id} className="p-5 space-y-2 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2"><Stars value={r.rating} />{r.verified && <StatusPill tone="good">Verified buyer</StatusPill>}</div>
              {r.title && <p className="font-semibold text-sm">{r.title}</p>}
              <p className="text-velvet-muted whitespace-pre-line">{r.body}</p>
              <p className="text-velvet-muted">{r.user?.name} ({r.user?.email}) on <span className="font-semibold text-velvet-ink">{r.product?.title || 'deleted product'}</span> · {formatDate(r.createdAt)}{r.variantLabel ? ` · ${r.variantLabel}` : ''}</p>
              <div className="flex flex-wrap gap-2 pt-2">
                {r.status !== 'approved' && <Btn onClick={() => act(() => api.patch(`/admin/reviews/${r.id}`, { status: 'approved' }), 'Approved')}><Check className="w-3.5 h-3.5" />Approve</Btn>}
                {r.status !== 'rejected' && <Btn variant="outline" onClick={() => act(() => api.patch(`/admin/reviews/${r.id}`, { status: 'rejected' }), 'Rejected')}><X className="w-3.5 h-3.5" />Reject</Btn>}
                <Btn variant="dangerOutline" onClick={() => window.confirm('Delete this review permanently?') && act(() => api.delete(`/admin/reviews/${r.id}`), 'Deleted')}><Trash2 className="w-3.5 h-3.5" />Delete</Btn>
              </div>
            </Card>
          ))}
          {data?.reviews?.length === 0 && <Card className="p-10 text-center text-xs text-velvet-muted">Nothing {status} right now.</Card>}
        </div>
      )}
      <Pager page={data?.page || 1} totalPages={data?.totalPages || 1} onPage={setPage} />
    </>
  );
}
