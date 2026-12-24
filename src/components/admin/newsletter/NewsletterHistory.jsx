// Sent and sending newsletters with their progress.
import React, { useEffect, useState } from 'react';
import { Mail } from 'lucide-react';
import api, { errMsg } from '@/services/api';
import useFetch from '@/hooks/useFetch';
import { formatDate } from '@/utils/formatters';
import { toast } from '@/utils/toast';
import NewsletterDetail from './NewsletterDetail';
import { PageHeader, Btn, Alert, Pager, EmptyState, StatusPill, ConfirmDialog, Spinner } from '../ui/kit';

const TONE = { sending: 'warn', sent: 'good', stopped: 'neutral' };

export default function NewsletterHistory({ onReuse }) {
  const [openId, setOpenId] = useState(null);
  if (openId) return <NewsletterDetail id={openId} onBack={() => setOpenId(null)} onReuse={onReuse} />;
  return <HistoryList onOpen={setOpenId} />;
}

function HistoryList({ onOpen }) {
  const [page, setPage] = useState(1);
  const [stopping, setStopping] = useState(null);
  const { data, loading, error, reload } = useFetch(
    async () => (await api.get('/admin/newsletter/campaigns', { params: { page } })).data,
    `nl-history:${page}`
  );
  const active = data?.campaigns.some((c) => c.status === 'sending');

  useEffect(() => {
    if (!active) return undefined;
    const t = setInterval(reload, 5000);
    return () => clearInterval(t);
  }, [active, reload]);

  const stop = async (id) => {
    try {
      await api.post(`/admin/newsletter/campaigns/${id}/stop`);
      toast.success('Sending stopped');
    } catch (e) {
      toast.error(errMsg(e));
    }
    reload();
  };

  return (
    <>
      <PageHeader title="Newsletter" accent="history">Progress updates while a newsletter is sending.</PageHeader>
      {error && <Alert tone="error" className="mb-4">{error}</Alert>}
      {loading && !data && <Spinner />}
      {data && !data.campaigns.length && <EmptyState icon={Mail} title="No newsletters sent yet." />}

      <ul className="space-y-3">
        {data?.campaigns.map((c) => (
          <li key={c.id} className="p-4 rounded-console border border-velvet-line bg-white space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <button type="button" onClick={() => onOpen(c.id)} className="font-bold break-words text-left underline underline-offset-4 min-h-[44px]">
                {c.subject}
              </button>
              <span className="flex items-center gap-2">
                <StatusPill tone={TONE[c.status]}>{c.status}</StatusPill>
                {c.status === 'sending' && <Btn size="sm" variant="danger" onClick={() => setStopping(c)}>Stop</Btn>}
              </span>
            </div>
            <p className="text-xs text-velvet-muted">
              {formatDate(c.createdAt)} · Sent {c.sent} of {c.total} · Failed {c.failed} · Remaining {c.remaining}
              {c.skipped ? ` · Not sent ${c.skipped}` : ''}
            </p>
            {c.pausedReason && (
              <p className="text-xs font-bold text-amber-800">Paused, will retry: {c.pausedReason}</p>
            )}
          </li>
        ))}
      </ul>
      <Pager page={page} totalPages={data?.totalPages} onPage={setPage} />

      <ConfirmDialog
        isOpen={!!stopping}
        onClose={() => setStopping(null)}
        title="Stop sending?"
        message="People who haven’t received it yet won’t get it. This can’t be resumed."
        confirmText="Stop sending"
        onConfirm={() => { stop(stopping.id); setStopping(null); }}
      />
    </>
  );
}
