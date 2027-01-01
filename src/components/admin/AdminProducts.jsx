// Admin product list (GET /api/admin/products): active AND inactive products, searchable by name or product code; props: none.
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FileUp, Plus, Search, Pencil, Trash2, ShoppingBag, Eye } from 'lucide-react';
import api, { errMsg } from '@/services/api';
import useFetch from '@/hooks/useFetch';
import usePageTitle from '@/hooks/usePageTitle';
import { formatPrice } from '@/utils/formatters';
import { toast } from '@/utils/toast';
import {
  PageHeader,
  Card,
  Btn,
  Alert,
  Pager,
  StatusPill,
  DataTable,
  EmptyState,
} from './ui/kit';
import Tabs from './ui/Tabs';
import { inputCls } from './ui/helpers';

export default function AdminProducts() {
  usePageTitle('Products · Admin');
  const navigate = useNavigate();
  const [q, setQ] = useState('');
  const [applied, setApplied] = useState('');
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState('all');
  const { data, loading, error, reload } = useFetch(
    async (signal) =>
      (
        await api.get('/admin/products', {
          params: { q: applied || undefined, status, page, limit: 20 },
          signal,
        })
      ).data,
    `${applied}:${status}:${page}`
  );
  const counts = data?.counts;
  const tabs = [
    { value: 'all', label: 'All', count: counts?.all },
    { value: 'active', label: 'Active', count: counts?.active },
    { value: 'inactive', label: 'Inactive', count: counts?.inactive },
  ];

  const remove = async (p) => {
    if (
      !window.confirm(
        `Delete “${p.title}” (${p.productCode || 'no code'}) permanently? It is also removed from collections and related-product lists. Consider deactivating it instead if it appears in past orders.`
      )
    )
      return;
    try {
      await api.delete(`/admin/products/${p._id}`);
      toast.success('Product deleted');
      reload();
    } catch (e) {
      toast.error(errMsg(e));
    }
  };

  const columns = [
    {
      key: 'product',
      header: 'Product',
      cell: (p) => (
        <div className="flex items-center gap-3 min-w-[220px]">
          <img
            src={p.image || '/logo/215344079_padded_logo.png'}
            alt=""
            className="w-11 h-11 rounded-console border border-velvet-line object-cover bg-velvet-lavender shrink-0"
          />
          <div className="min-w-0">
            <p className="font-bold text-velvet-ink truncate">{p.title}</p>
            <p className="flex flex-wrap items-center gap-1.5 mt-0.5">
              <code className="font-mono text-[11px] font-bold text-velvet-purple bg-velvet-lavender border border-velvet-line rounded px-1.5 py-0.5">
                {p.productCode || 'no code'}
              </code>
              {!p.isActive && <StatusPill tone="bad">Inactive</StatusPill>}
              {p.variantCount > 0 && <span className="text-xs text-velvet-muted">{p.variantCount} variants</span>}
            </p>
          </div>
        </div>
      ),
    },
    {
      key: 'category',
      header: 'Category',
      hideBelow: 'md',
      cell: (p) => (
        <span className="text-velvet-muted">
          {p.petType?.name} › {p.subcategory?.name || p.category?.name}
        </span>
      ),
    },
    {
      key: 'price',
      header: 'Price',
      cell: (p) => (
        <span className="font-bold text-velvet-plum tabular-nums whitespace-nowrap">
          {p.priceFrom ? `From ${formatPrice(p.priceFrom)}` : formatPrice(p.price)}
        </span>
      ),
    },
    {
      key: 'stock',
      header: 'Stock',
      cell: (p) =>
        p.inventory === 0 ? (
          <StatusPill tone="bad">Sold out</StatusPill>
        ) : p.lowStock ? (
          <StatusPill tone="warn">{p.inventory} left</StatusPill>
        ) : (
          <span className="tabular-nums font-semibold text-velvet-ink">{p.inventory}</span>
        ),
    },
    {
      key: 'flags',
      header: 'Flags',
      hideBelow: 'lg',
      cell: (p) => (
        <div className="flex flex-wrap gap-1">
          {p.isFeatured && <StatusPill>Featured</StatusPill>}
          {p.isBestseller && <StatusPill tone="good">Bestseller</StatusPill>}
        </div>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      cell: (p) => (
        <div className="flex justify-end items-center gap-3">
          <Link to={`/admin/products/${p._id}`} className="text-velvet-purple font-bold inline-flex items-center gap-1 hover:underline rounded px-1">
            <Eye className="w-3.5 h-3.5" aria-hidden="true" />
            View
          </Link>
          <Link
            to={`/admin/products/${p._id}/edit`}
            className="text-velvet-purple font-bold inline-flex items-center gap-1 hover:underline rounded px-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-velvet-purple/20"
          >
            <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
            Edit
          </Link>
          <button
            type="button"
            onClick={() => remove(p)}
            className="text-velvet-plum font-bold inline-flex items-center gap-1 hover:underline rounded px-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-velvet-purple/20"
          >
            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
            Delete
          </button>
        </div>
      ),
    },
  ];

  const renderCard = (p) => (
    <div className="space-y-3">
      <div className="flex items-start gap-3">
        <img
          src={p.image || '/logo/215344079_padded_logo.png'}
          alt=""
          className="w-14 h-14 rounded-console border border-velvet-line object-cover bg-velvet-lavender shrink-0"
        />
        <div className="flex-1 min-w-0">
          <p className="font-bold text-sm text-velvet-ink truncate">{p.title}</p>
          <p className="flex flex-wrap items-center gap-1.5 mt-1">
            <code className="font-mono text-[11px] font-bold text-velvet-purple bg-velvet-lavender border border-velvet-line rounded px-1.5 py-0.5">
              {p.productCode || 'no code'}
            </code>
            {!p.isActive && <StatusPill tone="bad">Inactive</StatusPill>}
          </p>
          <p className="text-xs text-velvet-muted mt-0.5">
            {p.petType?.name} › {p.subcategory?.name || p.category?.name}
          </p>
          <p className="text-sm font-bold text-velvet-plum tabular-nums mt-1">
            {p.priceFrom ? `From ${formatPrice(p.priceFrom)}` : formatPrice(p.price)}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        {p.inventory === 0 ? (
          <StatusPill tone="bad">Sold out</StatusPill>
        ) : p.lowStock ? (
          <StatusPill tone="warn">{p.inventory} left</StatusPill>
        ) : (
          <StatusPill>{p.inventory} in stock</StatusPill>
        )}
        {p.isFeatured && <StatusPill>Featured</StatusPill>}
        {p.isBestseller && <StatusPill tone="good">Bestseller</StatusPill>}
      </div>

      <div className="grid grid-cols-3 gap-2 pt-2 border-t border-velvet-line">
        <Btn variant="outline" size="sm" className="w-full" onClick={() => navigate(`/admin/products/${p._id}`)}>
          <Eye className="w-3.5 h-3.5" aria-hidden="true" />
          View
        </Btn>
        <Btn
          variant="outline"
          size="sm"
          onClick={() => navigate(`/admin/products/${p._id}/edit`)}
          className="w-full"
        >
          <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
          Edit
        </Btn>
        <Btn
          variant="dangerOutline"
          size="sm"
          onClick={() => remove(p)}
          className="w-full"
        >
          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
          Delete
        </Btn>
      </div>
    </div>
  );

  return (
    <>
      <PageHeader
        title="Products"
        actions={
          <>
            <Btn variant="outline" onClick={() => navigate('/admin/products/bulk-import')}>
              <FileUp className="w-4 h-4" aria-hidden="true" />
              Bulk import
            </Btn>
            <Btn onClick={() => navigate('/admin/products/new')}>
              <Plus className="w-4 h-4" aria-hidden="true" />
              New product
            </Btn>
          </>
        }
      >
        {counts ? `${counts.all} products · ${counts.active} active · ${counts.inactive} inactive` : 'Loading…'}
      </PageHeader>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          setPage(1);
          setApplied(q.trim());
        }}
        className="flex flex-col sm:flex-row gap-2 mb-4 w-full max-w-[460px]"
        role="search"
      >
        <div className="relative flex-1">
          <Search
            className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-velvet-muted pointer-events-none"
            aria-hidden="true"
          />
          <input
            className={`${inputCls} !pl-10`}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search by name or product code…"
            aria-label="Search products by name or product code"
          />
        </div>
        <Btn type="submit">Search</Btn>
      </form>

      <Tabs
        variant="pills"
        items={tabs}
        value={status}
        onChange={(v) => {
          setStatus(v);
          setPage(1);
        }}
      />

      {error && <Alert className="mb-4">{error}</Alert>}

      <DataTable
        columns={columns}
        rows={data?.items || []}
        rowKey="_id"
        loading={loading && !data}
        caption="Store products, active and inactive"
        renderCard={renderCard}
        empty={<EmptyState icon={ShoppingBag} title={applied ? `No products match “${applied}”.` : status === 'inactive' ? 'No inactive products.' : 'No products found.'} />}
      />

      <Pager page={data?.page || 1} totalPages={data?.totalPages || 1} onPage={setPage} />

      <Card className="p-4 mt-6 !bg-velvet-lavender/50 text-xs text-velvet-muted">
        <strong className="text-velvet-ink">Inactive products</strong> are hidden from customers but stay here, so you can edit, switch them back on or delete them.
        The product code is the short name to use in bulk import files.
      </Card>
    </>
  );
}
