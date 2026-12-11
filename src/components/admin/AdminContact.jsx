// Contact inbox – guide §9.14 (no reply endpoint: reply by email)
import React, { useState } from 'react';
import { Inbox } from 'lucide-react';
import api, { errMsg } from '@/services/api';
import useFetch from '@/hooks/useFetch';
import usePageTitle from '@/hooks/usePageTitle';
import { toast } from '@/utils/toast';
import {
  PageHeader,
  Card,
  Spinner,
  Alert,
  Pager,
  EmptyState,
  ConfirmDialog,
} from './ui/kit';
import Tabs from './ui/Tabs';
import MessageRow from './inbox/MessageRow';
import MessageDetails from './inbox/MessageDetails';

const STATUS_TABS = [
  ['', 'All'],
  ['new', 'New'],
  ['read', 'Read'],
  ['resolved', 'Resolved'],
];
const TONE = { new: 'warn', read: 'neutral', resolved: 'good' };

export default function AdminContact() {
  usePageTitle('Contact inbox · Admin');
  const [status, setStatus] = useState('new');
  const [page, setPage] = useState(1);
  const [open, setOpen] = useState(null);
  const [note, setNote] = useState('');
  const [confirmTarget, setConfirmTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const { data, loading, error, reload } = useFetch(
    async () =>
      (await api.get('/admin/contact', { params: { status: status || undefined, page, limit: 20 } }))
        .data,
    `con:${status}:${page}`
  );

  const patch = async (id, body, ok) => {
    try {
      await api.patch(`/admin/contact/${id}`, body);
      if (ok) toast.success(ok);
      reload();
    } catch (e) {
      toast.error(errMsg(e));
    }
  };

  const toggle = (m) => {
    if (open === m._id) return setOpen(null);
    setOpen(m._id);
    setNote(m.adminNote || '');
    if (m.status === 'new') patch(m._id, { status: 'read' });
  };

  const confirmDelete = async () => {
    if (!confirmTarget) return;
    setDeleting(true);
    try {
      await api.delete(`/admin/contact/${confirmTarget._id}`);
      setOpen(null);
      setConfirmTarget(null);
      reload();
    } catch (e) {
      toast.error(errMsg(e));
      setConfirmTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  const tabItems = STATUS_TABS.map(([v, l]) => ({
    value: v,
    label: l,
    count: v === 'new' && data?.newCount > 0 ? data.newCount : undefined,
  }));

  return (
    <>
      <PageHeader title="Contact" accent="inbox">
        Customers write to you here. Reply by email from your own mailbox.
      </PageHeader>

      <Tabs
        variant="pills"
        items={tabItems}
        value={status}
        onChange={(val) => {
          setStatus(val);
          setPage(1);
        }}
      />

      {error && (
        <Alert tone="error" className="mb-4">
          {error}
        </Alert>
      )}

      {loading && !data ? (
        <Spinner />
      ) : data?.messages?.length === 0 ? (
        <EmptyState icon={Inbox} title="No messages." />
      ) : (
        <div className="space-y-3">
          {(data?.messages || []).map((m) => {
            const isOpen = open === m._id;
            const panelId = `msg-panel-${m._id}`;
            return (
              <Card key={m._id} className="overflow-hidden">
                <MessageRow
                  message={m}
                  isOpen={isOpen}
                  tone={TONE[m.status]}
                  panelId={panelId}
                  onToggle={() => toggle(m)}
                />

                {isOpen && (
                  <MessageDetails
                    id={panelId}
                    message={m}
                    note={note}
                    onNoteChange={setNote}
                    onSaveNote={() => patch(m._id, { adminNote: note }, 'Note saved')}
                    onResolve={() =>
                      patch(m._id, { status: 'resolved', adminNote: note }, 'Marked resolved')
                    }
                    onReopen={() => patch(m._id, { status: 'read' })}
                    onDelete={() => setConfirmTarget(m)}
                  />
                )}
              </Card>
            );
          })}
        </div>
      )}

      <Pager page={data?.page || 1} totalPages={data?.totalPages || 1} onPage={setPage} />

      <ConfirmDialog
        open={!!confirmTarget}
        onClose={() => setConfirmTarget(null)}
        title="Delete message"
        message="Delete this message?"
        confirmLabel="Delete"
        tone="danger"
        busy={deleting}
        onConfirm={confirmDelete}
      />
    </>
  );
}
