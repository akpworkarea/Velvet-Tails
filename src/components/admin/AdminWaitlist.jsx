// Waitlist overview (restock planning) – guide §9.15
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Send } from 'lucide-react';
import api, { errMsg } from '@/services/api';
import useFetch from '@/hooks/useFetch';
import usePageTitle from '@/hooks/usePageTitle';
import { formatDate } from '@/utils/formatters';
import { toast } from '@/utils/toast';
import { PageHeader, Card, Btn, Spinner, Alert, StatusPill } from './ui/kit';

export default function AdminWaitlist() {
  usePageTitle('Waitlist · Admin');
  const { data, loading, error, reload } = useFetch(async () => (await api.get('/admin/waitlist')).data, 'wl');
  const [busy, setBusy] = useState(false);

  const notify = async () => {
    setBusy(true);
    try { const { data: r } = await api.post('/admin/waitlist/notify'); toast.success(`${r.sent} back-in-stock email${r.sent === 1 ? '' : 's'} sent`); reload(); } catch (e) { toast.error(errMsg(e)); } finally { setBusy(false); }
  };

  return (
    <>
      <PageHeader title="Waitlist" actions={<Btn onClick={notify} busy={busy}><Send className="w-4 h-4" />Send notifications now</Btn>}>
        {data ? `${data.totalWaiting} customers waiting.` : ''} Emails also go out automatically every 10 minutes once stock returns.
      </PageHeader>
      {error && <Alert>{error}</Alert>}
      {loading && !data ? <Spinner /> : (
        <Card className="overflow-x-auto"><table className="w-full text-xs">
          <thead className="text-left text-[10px] uppercase tracking-wider text-velvet-muted border-b border-velvet-line"><tr><th className="p-4">Product</th><th className="p-4">Variant</th><th className="p-4">Waiting</th><th className="p-4">Stock now</th><th className="p-4">Since</th></tr></thead>
          <tbody className="divide-y divide-velvet-line">
            {(data?.items || []).map((i) => (
              <tr key={`${i.productId}-${i.variantId}`}>
                <td className="p-4 font-semibold">{i.product ? <Link to={`/admin/products/${i.productId}/edit`} className="hover:text-velvet-purple">{i.product.title}</Link> : 'Deleted product'}</td>
                <td className="p-4 text-velvet-muted">{i.variantLabel || '—'}</td>
                <td className="p-4"><StatusPill tone="warn">{i.waiting}</StatusPill></td>
                <td className="p-4">{i.stock > 0 ? <StatusPill tone="good">{i.stock} in stock</StatusPill> : <StatusPill tone="bad">0</StatusPill>}</td>
                <td className="p-4 text-velvet-muted">{formatDate(i.since)}</td>
              </tr>
            ))}
            {data?.items?.length === 0 && <tr><td colSpan={5} className="p-10 text-center text-velvet-muted">Nobody is waiting for anything.</td></tr>}
          </tbody>
        </table></Card>
      )}
    </>
  );
}
