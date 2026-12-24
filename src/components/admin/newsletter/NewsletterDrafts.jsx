// Unfinished newsletters: continue or delete.
import React, { useState } from 'react';
import { Mail } from 'lucide-react';
import api, { errMsg } from '@/services/api';
import useFetch from '@/hooks/useFetch';
import { formatDate } from '@/utils/formatters';
import { toast } from '@/utils/toast';
import { PageHeader, Btn, Alert, EmptyState, ConfirmDialog, Spinner } from '../ui/kit';
import * as store from './draftStore';

export default function NewsletterDrafts({ onOpen }) {
  const [deleting, setDeleting] = useState(null);
  const { data, loading, error, reload } = useFetch(async () => {
    await store.flush(); // so the list includes what was just typed
    return (await api.get('/admin/newsletter/drafts')).data;
  }, 'nl-drafts');

  const remove = async (id) => {
    try {
      if (store.session().id === id) {
        await store.flush();
        store.discard();
      }
      await api.delete(`/admin/newsletter/drafts/${id}`);
      toast.success('Draft deleted');
    } catch (e) {
      toast.error(errMsg(e));
    }
    reload();
  };

  return (
    <>
      <PageHeader title="Newsletter" accent="drafts">Saved automatically while you write.</PageHeader>
      {error && <Alert tone="error" className="mb-4">{error}</Alert>}
      {loading && !data && <Spinner />}
      {data && !data.drafts.length && <EmptyState icon={Mail} title="No drafts." />}

      <ul className="space-y-3">
        {data?.drafts.map((d) => (
          <li key={d.id} className="p-4 rounded-console border border-velvet-line bg-white flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0 flex-1">
              <p className="font-bold break-words">{d.subject || '(no subject)'}</p>
              <p className="text-xs text-velvet-muted truncate">{formatDate(d.updatedAt)} · {d.message || 'No message yet'}</p>
            </div>
            <div className="flex gap-2">
              <Btn size="sm" onClick={() => { store.openDraft(d); onOpen(); }}>Continue</Btn>
              <Btn size="sm" variant="danger" onClick={() => setDeleting(d)}>Delete</Btn>
            </div>
          </li>
        ))}
      </ul>

      <ConfirmDialog
        isOpen={!!deleting}
        onClose={() => setDeleting(null)}
        title="Delete draft?"
        message={deleting?.subject || '(no subject)'}
        confirmText="Delete"
        onConfirm={() => { remove(deleting.id); setDeleting(null); }}
      />
    </>
  );
}
