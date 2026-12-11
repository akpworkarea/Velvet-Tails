// Review moderation – guide §9.13
import React, { useState } from 'react';
import { MessageSquareQuote } from 'lucide-react';
import api, { errMsg } from '@/services/api';
import useFetch from '@/hooks/useFetch';
import usePageTitle from '@/hooks/usePageTitle';
import { toast } from '@/utils/toast';
import {
  PageHeader,
  Spinner,
  Alert,
  Pager,
  EmptyState,
  ConfirmDialog,
} from './ui/kit';
import Tabs from './ui/Tabs';
import ReviewCard from './inbox/ReviewCard';

const STATUS_TABS = ['pending', 'approved', 'rejected'];

export default function AdminReviews() {
  usePageTitle('Reviews · Admin');
  const [status, setStatus] = useState('pending');
  const [page, setPage] = useState(1);
  const [busyId, setBusyId] = useState('');
  const [confirmTarget, setConfirmTarget] = useState(null);

  const { data, loading, error, reload } = useFetch(
    async () =>
      (await api.get('/admin/reviews', { params: { status, page, limit: 20 } })).data,
    `rev:${status}:${page}`
  );

  const act = async (reviewId, fn, ok) => {
    setBusyId(reviewId);
    try {
      await fn();
      toast.success(ok);
      reload();
    } catch (e) {
      toast.error(errMsg(e));
    } finally {
      setBusyId('');
    }
  };

  const tabItems = STATUS_TABS.map((t) => ({
    value: t,
    label: t.charAt(0).toUpperCase() + t.slice(1),
    count: t === 'pending' && data?.pendingCount > 0 ? data.pendingCount : undefined,
  }));

  const confirmDelete = async () => {
    if (!confirmTarget) return;
    const target = confirmTarget;
    await act(target.id, () => api.delete(`/admin/reviews/${target.id}`), 'Deleted');
    setConfirmTarget(null);
  };

  return (
    <>
      <PageHeader title="Review" accent="moderation">
        Product ratings update automatically after each decision.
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
      ) : data?.reviews?.length === 0 ? (
        <EmptyState
          icon={MessageSquareQuote}
          title={`Nothing ${status} right now.`}
        />
      ) : (
        <div className="space-y-3">
          {(data?.reviews || []).map((r) => (
            <ReviewCard
              key={r.id}
              review={r}
              busy={busyId === r.id}
              onApprove={(rev) =>
                act(
                  rev.id,
                  () => api.patch(`/admin/reviews/${rev.id}`, { status: 'approved' }),
                  'Approved'
                )
              }
              onReject={(rev) =>
                act(
                  rev.id,
                  () => api.patch(`/admin/reviews/${rev.id}`, { status: 'rejected' }),
                  'Rejected'
                )
              }
              onDelete={(rev) => setConfirmTarget(rev)}
            />
          ))}
        </div>
      )}

      <Pager page={data?.page || 1} totalPages={data?.totalPages || 1} onPage={setPage} />

      <ConfirmDialog
        open={!!confirmTarget}
        onClose={() => setConfirmTarget(null)}
        title="Delete review"
        message="Delete this review permanently?"
        confirmLabel="Delete"
        tone="danger"
        busy={!!confirmTarget && busyId === confirmTarget.id}
        onConfirm={confirmDelete}
      />
    </>
  );
}
