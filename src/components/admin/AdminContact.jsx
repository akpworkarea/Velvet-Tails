// Contact inbox – guide §9.14 (no reply endpoint: reply by email)
import React, { useState } from 'react';
import { Mail, Trash2 } from 'lucide-react';
import api, { errMsg } from '@/services/api';
import useFetch from '@/hooks/useFetch';
import usePageTitle from '@/hooks/usePageTitle';
import { formatDate } from '@/utils/formatters';
import { toast } from '@/utils/toast';
import { PageHeader, Card, Btn, Spinner, Alert, Pager, StatusPill } from './ui/kit';
import { inputCls } from './ui/helpers';

const TABS = [['', 'All'], ['new', 'New'], ['read', 'Read'], ['resolved', 'Resolved']];
const TONE = { new: 'warn', read: 'neutral', resolved: 'good' };

export default function AdminContact() {
  usePageTitle('Contact inbox · Admin');
  const [status, setStatus] = useState('new');
  const [page, setPage] = useState(1);
  const [open, setOpen] = useState(null);
  const [note, setNote] = useState('');
  const { data, loading, error, reload } = useFetch(async () => (await api.get('/admin/contact', { params: { status: status || undefined, page, limit: 20 } })).data, `con:${status}:${page}`);

  const patch = async (id, body, ok) => { try { await api.patch(`/admin/contact/${id}`, body); if (ok) toast.success(ok); reload(); } catch (e) { toast.error(errMsg(e)); } };
  const toggle = (m) => { if (open === m._id) return setOpen(null); setOpen(m._id); setNote(m.adminNote || ''); if (m.status === 'new') patch(m._id, { status: 'read' }); };

  return (
    <>
      <PageHeader title="Contact" accent="inbox">Customers write to you here. Reply by email from your own mailbox.</PageHeader>
      <div className="flex flex-wrap gap-2 mb-5" role="tablist">{TABS.map(([v, l]) => <button key={l} role="tab" aria-selected={v === status} type="button" onClick={() => { setStatus(v); setPage(1); }} className={`px-4 py-2 rounded-full text-xs font-semibold border ${v === status ? 'bg-velvet-purple text-white border-velvet-purple' : 'bg-white border-velvet-line hover:border-velvet-purple'}`}>{l}{v === 'new' && data?.newCount > 0 ? ` (${data.newCount})` : ''}</button>)}</div>
      {error && <Alert>{error}</Alert>}
      {loading && !data ? <Spinner /> : (
        <div className="space-y-3">
          {(data?.messages || []).map((m) => (
            <Card key={m._id} className="text-xs">
              <button type="button" onClick={() => toggle(m)} aria-expanded={open === m._id} className="w-full text-left p-4 flex items-center gap-3">
                <div className="flex-1 min-w-0"><p className="font-semibold text-sm truncate">{m.name} <span className="font-normal text-velvet-muted">· {m.topic}{m.orderNumber ? ` · ${m.orderNumber}` : ''}</span></p><p className="text-velvet-muted truncate">{m.message}</p></div>
                <StatusPill tone={TONE[m.status]}>{m.status}</StatusPill><span className="text-velvet-muted hidden sm:inline">{formatDate(m.createdAt)}</span>
              </button>
              {open === m._id && (
                <div className="px-4 pb-4 space-y-3 border-t border-velvet-line pt-3">
                  <p className="whitespace-pre-line text-velvet-ink">{m.message}</p>
                  <p className="text-velvet-muted">Ref {m.reference} · {m.email}{m.phone ? ` · ${m.phone}` : ''}</p>
                  <textarea className={inputCls} rows={2} maxLength={2000} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Internal note" aria-label="Internal note" />
                  <div className="flex flex-wrap gap-2"><a href={`mailto:${m.email}?subject=${encodeURIComponent(`Re: ${m.reference}`)}`} className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-velvet-purple text-white text-xs font-bold uppercase tracking-wider"><Mail className="w-3.5 h-3.5" />Reply by email</a>
                    <Btn variant="outline" onClick={() => patch(m._id, { adminNote: note }, 'Note saved')}>Save note</Btn>
                    {m.status !== 'resolved' ? <Btn variant="outline" onClick={() => patch(m._id, { status: 'resolved', adminNote: note }, 'Marked resolved')}>Mark resolved</Btn> : <Btn variant="outline" onClick={() => patch(m._id, { status: 'read' })}>Reopen</Btn>}
                    <Btn variant="dangerOutline" onClick={() => window.confirm('Delete this message?') && api.delete(`/admin/contact/${m._id}`).then(() => { setOpen(null); reload(); }).catch((e) => toast.error(errMsg(e)))} aria-label="Delete"><Trash2 className="w-3.5 h-3.5" /></Btn></div>
                </div>
              )}
            </Card>
          ))}
          {data?.messages?.length === 0 && <Card className="p-10 text-center text-xs text-velvet-muted">No messages.</Card>}
        </div>
      )}
      <Pager page={data?.page || 1} totalPages={data?.totalPages || 1} onPage={setPage} />
    </>
  );
}
