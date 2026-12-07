// Bulk stock editor – POST /api/admin/inventory (partial success is normal) with DataTable and mobile StickyActionBar; props: none.
import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Boxes } from 'lucide-react';
import api, { errMsg } from '@/services/api';
import useFetch from '@/hooks/useFetch';
import usePageTitle from '@/hooks/usePageTitle';
import { toast } from '@/utils/toast';
import { cn } from '@/utils/cn';
import {
  PageHeader,
  Btn,
  Alert,
  Pager,
  StatusPill,
  DataTable,
  EmptyState,
  StickyActionBar,
} from './ui/kit';
import { inputCls } from './ui/helpers';

export default function AdminInventory() {
  usePageTitle('Inventory · Admin');
  const [page, setPage] = useState(1);
  const [edits, setEdits] = useState({}); // key -> new value
  const [rowErrors, setRowErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  // For variant products the real stock lives on variants → fetch each product's variants lazily via list endpoint
  const { data, loading, reload } = useFetch(async () => {
    const { data: list } = await api.get('/products', { params: { page, limit: 20, sort: 'newest' } });
    const rows = await Promise.all(
      list.items.map(async (p) => {
        if (!p.hasVariants)
          return [
            {
              key: p._id,
              id: p._id,
              title: p.title,
              label: '',
              stock: p.inventory,
              image: p.images?.[0]?.url,
              slug: p._id,
            },
          ];
        try {
          const { data: v } = await api.get(`/admin/products/${p._id}/variants`);
          return v.variants.map((x) => ({
            key: `${p._id}:${x.id}`,
            id: p._id,
            variantId: x.id,
            title: p.title,
            label: [x.color?.name, x.size?.label].filter(Boolean).join(' / '),
            stock: x.inventory,
            image: p.images?.[0]?.url,
            slug: p._id,
          }));
        } catch {
          return [];
        }
      })
    );
    return { rows: rows.flat(), totalPages: list.totalPages, page: list.page };
  }, `inv:${page}`);

  const dirty = useMemo(
    () =>
      Object.entries(edits).filter(
        ([k, v]) => v !== '' && data?.rows.find((r) => r.key === k && String(r.stock) !== String(v))
      ),
    [edits, data]
  );

  const dirtyKeys = useMemo(() => new Set(dirty.map(([k]) => k)), [dirty]);

  const save = async () => {
    setBusy(true);
    setError('');
    setRowErrors({});
    const updates = dirty.map(([k, v]) => {
      const r = data.rows.find((x) => x.key === k);
      return { id: r.id, ...(r.variantId ? { variantId: r.variantId } : {}), inventory: Number(v) };
    });
    try {
      const { data: res } = await api.post('/admin/inventory', { updates });
      const errs = {};
      (res.errors || []).forEach((e) => {
        const row = data.rows.find(
          (r) => r.id === e.id && (!e.variantId || r.variantId === e.variantId)
        );
        errs[row?.key || e.id] = e.error;
      });
      setRowErrors(errs);
      toast[res.errors?.length ? 'info' : 'success'](res.summary);
      setEdits({});
      reload();
    } catch (e) {
      setError(errMsg(e));
    } finally {
      setBusy(false);
    }
  };

  const renderStockPill = (stock) =>
    stock === 0 ? (
      <StatusPill tone="bad">0</StatusPill>
    ) : stock <= 5 ? (
      <StatusPill tone="warn">{stock}</StatusPill>
    ) : (
      <span className="tabular-nums font-semibold text-velvet-ink">{stock}</span>
    );

  const renderRowError = (key) =>
    rowErrors[key] ? (
      <p role="alert" className="flex items-center gap-1.5 text-xs font-bold text-velvet-plum mt-1.5">
        <span
          aria-hidden="true"
          className="w-4 h-4 rounded-full bg-velvet-golden border border-velvet-plum text-velvet-plum text-[10px] font-extrabold inline-flex items-center justify-center shrink-0 leading-none"
        >
          !
        </span>
        <span>{rowErrors[key]}</span>
      </p>
    ) : null;

  const columns = [
    {
      key: 'product',
      header: 'Product',
      cell: (r) => (
        <div className="flex items-center gap-3 min-w-[200px]">
          <img
            src={r.image || '/logo/215344079_padded_logo.png'}
            alt=""
            className="w-10 h-10 rounded-console border border-velvet-line object-cover bg-velvet-lavender shrink-0"
          />
          <Link
            to={`/admin/products/${r.id}/edit`}
            className="font-bold text-velvet-ink hover:text-velvet-purple rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-velvet-purple/20"
          >
            {r.title}
          </Link>
        </div>
      ),
    },
    {
      key: 'variant',
      header: 'Variant',
      cell: (r) => <span className="text-velvet-muted">{r.label || '—'}</span>,
    },
    {
      key: 'current',
      header: 'Current',
      cell: (r) => renderStockPill(r.stock),
    },
    {
      key: 'newStock',
      header: 'New stock',
      cell: (r) => (
        <input
          className={cn(inputCls, '!w-24 md:!min-h-[36px] !py-1 tabular-nums')}
          type="number"
          min="0"
          step="1"
          aria-label={`New stock for ${r.title} ${r.label}`}
          aria-invalid={!!rowErrors[r.key]}
          value={edits[r.key] ?? ''}
          placeholder={String(r.stock)}
          onChange={(e) => setEdits((s) => ({ ...s, [r.key]: e.target.value }))}
        />
      ),
    },
  ];

  const renderCard = (r) => (
    <div className="space-y-3">
      <div className="flex items-start gap-3">
        <img
          src={r.image || '/logo/215344079_padded_logo.png'}
          alt=""
          className="w-11 h-11 rounded-console border border-velvet-line object-cover bg-velvet-lavender shrink-0"
        />
        <div className="flex-1 min-w-0">
          <Link
            to={`/admin/products/${r.id}/edit`}
            className="font-bold text-sm text-velvet-ink hover:text-velvet-purple block truncate"
          >
            {r.title}
          </Link>
          <p className="text-xs text-velvet-muted mt-0.5">{r.label || 'Single variant'}</p>
        </div>
        <div className="shrink-0">{renderStockPill(r.stock)}</div>
      </div>

      <label className="block pt-2 border-t border-velvet-line">
        <span className="block text-[12.5px] font-extrabold text-velvet-plum mb-1.5">New stock</span>
        <input
          className={cn(inputCls, 'tabular-nums')}
          type="number"
          min="0"
          step="1"
          aria-label={`New stock for ${r.title} ${r.label}`}
          aria-invalid={!!rowErrors[r.key]}
          value={edits[r.key] ?? ''}
          placeholder={String(r.stock)}
          onChange={(e) => setEdits((s) => ({ ...s, [r.key]: e.target.value }))}
        />
        {renderRowError(r.key)}
      </label>
    </div>
  );

  return (
    <div className={dirty.length > 0 ? 'pb-24 lg:pb-0' : undefined}>
      <PageHeader
        title="Inventory"
        actions={
          <Btn onClick={save} busy={busy} disabled={!dirty.length}>
            Save {dirty.length || ''} change{dirty.length === 1 ? '' : 's'}
          </Btn>
        }
      >
        Edit stock levels inline. Variant products show one row per variant.
      </PageHeader>

      {error && <Alert className="mb-4">{error}</Alert>}

      <DataTable
        columns={columns}
        rows={data?.rows || []}
        rowKey="key"
        loading={loading && !data}
        caption="Bulk product and variant stock editor"
        rowClassName={(r) =>
          dirtyKeys.has(r.key)
            ? '!bg-velvet-lavender !border-l-4 !border-l-velvet-golden [&>td:first-child]:!border-l-4 [&>td:first-child]:!border-l-velvet-golden'
            : ''
        }
        renderRowAfter={(r) => renderRowError(r.key)}
        renderCard={renderCard}
        empty={<EmptyState icon={Boxes} title="No inventory rows found." />}
      />

      <Pager
        page={data?.page || 1}
        totalPages={data?.totalPages || 1}
        onPage={(p) => {
          setEdits({});
          setPage(p);
        }}
      />

      <StickyActionBar
        show={dirty.length > 0}
        message={`${dirty.length} unsaved change${dirty.length === 1 ? '' : 's'}`}
        actionLabel="Save"
        onAction={save}
        busy={busy}
      />
    </div>
  );
}
