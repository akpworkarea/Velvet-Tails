// Waitlist overview (restock planning) – guide §9.15
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, Bell } from 'lucide-react';
import api, { errMsg } from '@/services/api';
import useFetch from '@/hooks/useFetch';
import usePageTitle from '@/hooks/usePageTitle';
import { formatDate } from '@/utils/formatters';
import { toast } from '@/utils/toast';
import {
  PageHeader,
  Btn,
  Alert,
  StatusPill,
  DataTable,
  EmptyState,
} from './ui/kit';

export default function AdminWaitlist() {
  usePageTitle('Waitlist · Admin');
  const { data, loading, error, reload } = useFetch(
    async () => (await api.get('/admin/waitlist')).data,
    'wl'
  );
  const [busy, setBusy] = useState(false);

  const notify = async () => {
    setBusy(true);
    try {
      const { data: r } = await api.post('/admin/waitlist/notify');
      toast.success(`${r.sent} back-in-stock email${r.sent === 1 ? '' : 's'} sent`);
      reload();
    } catch (e) {
      toast.error(errMsg(e));
    } finally {
      setBusy(false);
    }
  };

  const renderStockPill = (stock) =>
    stock > 0 ? (
      <StatusPill tone="good" className="tabular-nums">
        {stock} in stock
      </StatusPill>
    ) : (
      <StatusPill tone="bad">0</StatusPill>
    );

  const columns = [
    {
      key: 'product',
      header: 'Product',
      cell: (item) =>
        item.product ? (
          <Link
            to={`/admin/products/${item.productId}/edit`}
            className="font-bold text-velvet-purple underline underline-offset-4 hover:text-velvet-plum rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-velvet-purple/20"
          >
            {item.product.title}
          </Link>
        ) : (
          <span className="text-velvet-muted">Deleted product</span>
        ),
    },
    {
      key: 'variant',
      header: 'Variant',
      cell: (item) => (
        <span className="text-velvet-muted">{item.variantLabel || '—'}</span>
      ),
    },
    {
      key: 'waiting',
      header: 'Waiting',
      cell: (item) => (
        <StatusPill tone="warn" className="tabular-nums">
          {item.waiting}
        </StatusPill>
      ),
    },
    {
      key: 'stock',
      header: 'Stock now',
      cell: (item) => renderStockPill(item.stock),
    },
    {
      key: 'since',
      header: 'Since',
      cell: (item) => (
        <span className="text-velvet-muted tabular-nums whitespace-nowrap">
          {formatDate(item.since)}
        </span>
      ),
    },
  ];

  const renderCard = (item) => (
    <div className="space-y-3">
      <div>
        {item.product ? (
          <Link
            to={`/admin/products/${item.productId}/edit`}
            className="font-bold text-sm text-velvet-purple underline underline-offset-4 hover:text-velvet-plum rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-velvet-purple/20"
          >
            {item.product.title}
          </Link>
        ) : (
          <p className="font-bold text-sm text-velvet-muted">Deleted product</p>
        )}
        <p className="text-xs text-velvet-muted mt-0.5">{item.variantLabel || '—'}</p>
      </div>

      <div className="grid grid-cols-2 gap-3 pt-2.5 border-t border-velvet-line">
        <div>
          <p className="text-[11px] font-extrabold uppercase tracking-wider text-velvet-muted mb-1">
            Waiting
          </p>
          <StatusPill tone="warn" className="tabular-nums">
            {item.waiting}
          </StatusPill>
        </div>

        <div>
          <p className="text-[11px] font-extrabold uppercase tracking-wider text-velvet-muted mb-1">
            Stock now
          </p>
          {renderStockPill(item.stock)}
        </div>
      </div>

      <div className="pt-2 border-t border-velvet-line">
        <p className="text-[11px] font-extrabold uppercase tracking-wider text-velvet-muted mb-0.5">
          Since
        </p>
        <p className="text-xs font-semibold text-velvet-ink tabular-nums">
          {formatDate(item.since)}
        </p>
      </div>
    </div>
  );

  return (
    <>
      <PageHeader
        title="Waitlist"
        actions={
          <Btn onClick={notify} busy={busy}>
            <Mail className="w-4 h-4" aria-hidden="true" />
            Send notifications now
          </Btn>
        }
      >
        {data ? `${data.totalWaiting} customers waiting.` : ''} Emails also go out automatically
        every 10 minutes once stock returns.
      </PageHeader>

      {error && (
        <Alert tone="error" className="mb-4">
          {error}
        </Alert>
      )}

      <DataTable
        columns={columns}
        rows={data?.items || []}
        rowKey={(item) => `${item.productId}-${item.variantId}`}
        loading={loading && !data}
        caption="Waitlist items and back-in-stock counts"
        renderCard={renderCard}
        empty={<EmptyState icon={Bell} title="Nobody is waiting for anything." />}
      />
    </>
  );
}
