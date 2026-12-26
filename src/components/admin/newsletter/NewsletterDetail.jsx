// One sent (or sending) newsletter: counts, the email itself, recipients, Use again and Retry failed.
import React, { useEffect, useState } from 'react';
import api, { errMsg } from '@/services/api';
import useFetch from '@/hooks/useFetch';
import { formatDate } from '@/utils/formatters';
import { toast } from '@/utils/toast';
import { cn } from '@/utils/cn';
import { PageHeader, Btn, Alert, Pager, StatTile, StatusPill, ConfirmDialog, Spinner } from '../ui/kit';
import * as store from './draftStore';

const FILTERS = [['', 'All'], ['sent', 'Sent'], ['failed', 'Failed'], ['queued', 'Waiting'], ['skipped', 'Not sent']];
const LABEL = { sent: 'Sent', failed: 'Failed', queued: 'Waiting', skipped: 'Not sent' };
const COLOR = { sent: 'text-emerald-800', failed: 'text-red-700', queued: 'text-amber-800', skipped: 'text-velvet-muted' };
const TONE = { sending: 'warn', sent: 'good', stopped: 'neutral' };

export default function NewsletterDetail({ id, onBack, onReuse }) {
  const [status, setStatus] = useState('');
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);
  const [confirm, setConfirm] = useState(null); // 'retry' | 'stop'

  const info = useFetch(async () => (await api.get(`/admin/newsletter/campaigns/${id}`)).data, `nl-one:${id}`);
  const list = useFetch(
    async () => (await api.get(`/admin/newsletter/campaigns/${id}/recipients`, { params: { status: status || undefined, q: q || undefined, page } })).data,
    `nl-who:${id}:${status}:${q}:${page}`
  );
  const c = info.data;
  const sending = c?.status === 'sending';
  const { reload: reloadInfo } = info;
  const { reload: reloadList } = list;

  useEffect(() => {
    if (!sending) return undefined;
    const t = setInterval(() => { reloadInfo(); reloadList(); }, 5000);
    return () => clearInterval(t);
  }, [sending, reloadInfo, reloadList]);

  const act = async (path, message) => {
    try {
      await api.post(`/admin/newsletter/campaigns/${id}/${path}`);
      toast.success(message);
    } catch (e) {
      toast.error(errMsg(e));
    }
    reloadInfo();
    reloadList();
  };

  const useAgain = () => {
    store.startNew();
    store.edit(store.pick(c));
    onReuse();
  };

  const back = <Btn variant="outline" size="sm" onClick={onBack}>← History</Btn>;
  if (!c) return <>{back}{info.error ? <Alert tone="error" className="mt-3">{info.error}</Alert> : <Spinner />}</>;

  return (
    <>
      <div className="mb-3">{back}</div>
      <PageHeader title={c.subject}>
        <StatusPill tone={TONE[c.status]}>{c.status}</StatusPill> {formatDate(c.createdAt)}
      </PageHeader>

      <div className="grid grid-cols-2 sm:flex gap-2 sm:justify-end mb-4">
        <Btn variant="outline" onClick={useAgain}>Use again</Btn>
        {c.failed > 0 && <Btn onClick={() => setConfirm('retry')}>Retry {c.failed} failed</Btn>}
        {sending && <Btn variant="danger" onClick={() => setConfirm('stop')}>Stop</Btn>}
      </div>

      {c.pausedReason && <Alert tone="warning" className="mb-4">Paused, will retry: {c.pausedReason}</Alert>}

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
        <StatTile label="Sent" value={c.sent} />
        <StatTile label="Failed" value={c.failed} />
        <StatTile label="Remaining" value={c.remaining} />
        <StatTile label="Total" value={c.total} />
      </div>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,400px)_minmax(0,1fr)] items-start">
        <iframe
          title="Sent newsletter"
          sandbox="allow-same-origin"
          srcDoc={c.html}
          className="order-2 lg:order-1 w-full h-[560px] rounded-console border border-velvet-line bg-white"
        />
        <section aria-label="Recipients" className="order-1 lg:order-2 min-w-0 p-4 rounded-console border border-velvet-line bg-white">
          <h3 className="font-extrabold mb-2">Recipients</h3>
          <input
            type="search"
            value={q}
            onChange={(e) => { setQ(e.target.value); setPage(1); }}
            placeholder="Search email"
            aria-label="Search recipients"
            className="w-full min-h-[44px] px-3 mb-2 rounded-console border border-velvet-line text-sm"
          />
          <div className="flex flex-wrap gap-1.5 mb-2">
            {FILTERS.map(([value, label]) => (
              <Btn key={label} size="sm" variant={status === value ? 'primary' : 'outline'} aria-pressed={status === value} onClick={() => { setStatus(value); setPage(1); }}>
                {label}
              </Btn>
            ))}
          </div>
          {list.error && <Alert tone="error">{list.error}</Alert>}
          <ul>
            {list.data?.recipients.map((r) => (
              <li key={r.id} className="flex flex-wrap justify-between gap-x-3 gap-y-1 border-t border-velvet-line py-2.5 text-[13px]">
                <span className="break-all">{r.email}</span>
                <span className={cn('font-bold break-words', COLOR[r.status])}>
                  {LABEL[r.status]}{r.error ? `: ${r.error}` : ''}
                </span>
              </li>
            ))}
          </ul>
          {list.data && !list.data.total && <p className="text-sm text-velvet-muted py-3">Nobody matches.</p>}
          <Pager page={page} totalPages={list.data?.totalPages} onPage={setPage} />
        </section>
      </div>

      <ConfirmDialog
        isOpen={!!confirm}
        onClose={() => setConfirm(null)}
        title={confirm === 'stop' ? 'Stop sending?' : 'Retry failed emails?'}
        message={confirm === 'stop'
          ? 'People who haven’t received it yet won’t get it. This can’t be resumed.'
          : 'Only the failed addresses are tried again. One interrupted by a restart may receive it twice.'}
        confirmText={confirm === 'stop' ? 'Stop sending' : 'Retry'}
        onConfirm={() => {
          act(confirm, confirm === 'stop' ? 'Sending stopped' : 'Retrying');
          setConfirm(null);
        }}
      />
    </>
  );
}
