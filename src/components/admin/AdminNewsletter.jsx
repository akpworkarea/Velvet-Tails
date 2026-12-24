// Newsletter subscribers: counts, search, status filter, CSV export and per-row actions.
import React, { useState } from 'react';
import { Mail } from 'lucide-react';
import api, { errMsg, downloadPdf as downloadFile } from '@/services/api';
import useFetch from '@/hooks/useFetch';
import usePageTitle from '@/hooks/usePageTitle';
import { formatDate } from '@/utils/formatters';
import { toast } from '@/utils/toast';
import { PageHeader, Btn, Alert, Pager, DataTable, EmptyState, StatTile, StatusPill, ConfirmDialog } from './ui/kit';
import Tabs from './ui/Tabs';
import NewsletterCompose from './newsletter/NewsletterCompose';
import NewsletterHistory from './newsletter/NewsletterHistory';
import NewsletterDrafts from './newsletter/NewsletterDrafts';

const VIEWS = [['list', 'Subscribers'], ['write', 'Write'], ['drafts', 'Drafts'], ['history', 'History']].map(([value, label]) => ({ value, label }));

const TABS = [['', 'All'], ['subscribed', 'Subscribed'], ['pending', 'Pending'], ['unsubscribed', 'Unsubscribed']]
  .map(([value, label]) => ({ value, label }));
const TONE = { subscribed: 'good', pending: 'warn', unsubscribed: 'neutral' };

export default function AdminNewsletter() {
  usePageTitle('Newsletter · Admin');
  const [view, setView] = useState('list');
  return (
    <>
      <div className="mb-4">
        <Tabs items={VIEWS} value={view} onChange={setView} />
      </div>
      {view === 'list' && <Subscribers />}
      {view === 'write' && <NewsletterCompose onSent={() => setView('history')} />}
      {view === 'drafts' && <NewsletterDrafts onOpen={() => setView('write')} />}
      {view === 'history' && <NewsletterHistory onReuse={() => setView('write')} />}
    </>
  );
}

function Subscribers() {
  const [status, setStatus] = useState('');
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);
  const [target, setTarget] = useState(null); // { row, type: 'delete' | 'unsubscribe' }
  const [busy, setBusy] = useState(false);

  const { data, loading, error, reload } = useFetch(
    async () => (await api.get('/admin/newsletter', { params: { status: status || undefined, q: q || undefined, page } })).data,
    `nl:${status}:${q}:${page}`
  );

  const act = async (call, message) => {
    setBusy(true);
    try {
      const res = await call();
      toast.success(typeof message === 'function' ? message(res.data) : message);
      reload();
    } catch (e) {
      toast.error(errMsg(e));
    } finally {
      setBusy(false);
    }
  };

  const exportCsv = () => {
    const query = new URLSearchParams({ status: status || 'subscribed', ...(q ? { q } : {}) });
    downloadFile(`/admin/newsletter/export?${query}`, 'newsletter-subscribers.csv').catch(() => toast.error('Export failed'));
  };

  const actions = (r) => (
    <div className="flex flex-wrap gap-2 md:justify-end">
      {r.status === 'pending' && (
        <Btn variant="outline" size="sm" disabled={busy} onClick={() => act(() => api.post(`/admin/newsletter/${r.id}/resend`), 'Confirmation email sent')}>
          Resend
        </Btn>
      )}
      {r.status !== 'unsubscribed' && (
        <Btn variant="outline" size="sm" disabled={busy} onClick={() => setTarget({ row: r, type: 'unsubscribe' })}>Unsubscribe</Btn>
      )}
      <Btn variant="danger" size="sm" disabled={busy} onClick={() => setTarget({ row: r, type: 'delete' })}>Delete</Btn>
    </div>
  );
  const pill = (r) => <StatusPill tone={TONE[r.status]}>{r.status}</StatusPill>;
  const type = (r) => (r.account ? `Account: ${r.account.name}` : 'Guest');

  const columns = [
    { key: 'email', header: 'Email', cell: (r) => <span className="font-bold break-all">{r.email}</span> },
    { key: 'status', header: 'Status', cell: pill },
    { key: 'type', header: 'Type', cell: type },
    { key: 'source', header: 'Signed up from', hideBelow: 'lg', cell: (r) => r.source },
    { key: 'date', header: 'Date', hideBelow: 'lg', cell: (r) => <span className="whitespace-nowrap">{formatDate(r.createdAt)}</span> },
    { key: 'actions', header: 'Actions', align: 'right', cell: actions },
  ];

  const card = (r) => (
    <div className="space-y-2 text-xs">
      <p className="font-bold text-sm break-all">{r.email}</p>
      <div className="flex items-center gap-2">{pill(r)}<span>{type(r)}</span></div>
      <p className="text-velvet-muted">{r.source} · {formatDate(r.createdAt)}</p>
      {actions(r)}
    </div>
  );

  return (
    <>
      <PageHeader title="Newsletter" accent="subscribers">
        Only people who confirmed their email are subscribed.
      </PageHeader>

      {error && <Alert tone="error" className="mb-4">{error}</Alert>}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4">
        <StatTile label="Subscribed" value={data?.counts.subscribed ?? '—'} />
        <StatTile label="Pending" value={data?.counts.pending ?? '—'} />
        <StatTile label="Unsubscribed" value={data?.counts.unsubscribed ?? '—'} />
      </div>

      {data?.unasked > 0 && (
        <Alert tone="info" className="mb-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span>{data.unasked} earlier signup(s) have not been asked to confirm. Up to 50 are emailed per click.</span>
            <Btn size="sm" disabled={busy} onClick={() => act(() => api.post('/admin/newsletter/ask-existing'), (d) => `${d.sent} sent, ${d.failed} failed, ${d.remaining} left`)}>
              Ask them to confirm
            </Btn>
          </div>
        </Alert>
      )}

      <div className="flex flex-col sm:flex-row gap-3 mb-4">
        <input
          type="search"
          value={q}
          onChange={(e) => { setQ(e.target.value); setPage(1); }}
          placeholder="Search by email"
          aria-label="Search by email"
          className="flex-1 min-h-[44px] px-4 rounded-console border border-velvet-line bg-white text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-velvet-purple/20"
        />
        <Btn variant="outline" onClick={exportCsv}>Export CSV</Btn>
      </div>

      <Tabs variant="pills" items={TABS} value={status} onChange={(v) => { setStatus(v); setPage(1); }} />

      <DataTable
        columns={columns}
        rows={data?.subscribers || []}
        rowKey="id"
        loading={loading}
        renderCard={card}
        caption="Newsletter subscribers"
        empty={<EmptyState icon={Mail} title="No subscribers found." />}
      />
      <Pager page={page} totalPages={data?.totalPages} onPage={setPage} />

      <ConfirmDialog
        isOpen={!!target}
        onClose={() => setTarget(null)}
        title={target?.type === 'delete' ? 'Delete subscriber?' : 'Unsubscribe?'}
        message={target?.row.email}
        confirmText={target?.type === 'delete' ? 'Delete' : 'Unsubscribe'}
        onConfirm={() => {
          const { row, type: kind } = target;
          if (kind === 'delete') act(() => api.delete(`/admin/newsletter/${row.id}`), 'Deleted');
          else act(() => api.post(`/admin/newsletter/${row.id}/unsubscribe`), 'Unsubscribed');
        }}
      />
    </>
  );
}
