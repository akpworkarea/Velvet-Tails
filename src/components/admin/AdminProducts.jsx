// Admin product list. There is NO admin list endpoint (guide §9.5) → uses public GET /api/products (active only).
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Plus, Search, Pencil, Trash2 } from 'lucide-react';
import api, { errMsg } from '@/services/api';
import useFetch from '@/hooks/useFetch';
import usePageTitle from '@/hooks/usePageTitle';
import { formatPrice } from '@/utils/formatters';
import { toast } from '@/utils/toast';
import { PageHeader, Card, Btn, Spinner, Alert, Pager, StatusPill } from './ui/kit';
import { inputCls } from './ui/helpers';

export default function AdminProducts() {
  usePageTitle('Products · Admin');
  const navigate = useNavigate();
  const [q, setQ] = useState('');
  const [applied, setApplied] = useState('');
  const [page, setPage] = useState(1);
  const [openId, setOpenId] = useState('');
  const { data, loading, error, reload } = useFetch(
    async () => (await api.get('/products', { params: { q: applied || undefined, page, limit: 20, sort: 'newest' } })).data,
    `${applied}:${page}`
  );

  const remove = async (p) => {
    if (!window.confirm(`Delete “${p.title}” permanently? Consider deactivating it instead if it appears in past orders.`)) return;
    try { await api.delete(`/admin/products/${p._id}`); toast.success('Product deleted'); reload(); } catch (e) { toast.error(errMsg(e)); }
  };

  return (
    <>
      <PageHeader title="Products" actions={<Btn onClick={() => navigate('/admin/products/new')}><Plus className="w-4 h-4" />New product</Btn>}>
        {data ? `${data.total} active products` : 'Loading…'}
      </PageHeader>

      <form onSubmit={(e) => { e.preventDefault(); setPage(1); setApplied(q.trim()); }} className="flex gap-2 mb-4 max-w-md" role="search">
        <div className="relative flex-1"><Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-velvet-muted" /><input className={`${inputCls} pl-9`} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search products…" aria-label="Search products" /></div>
        <Btn type="submit">Search</Btn>
      </form>

      {error && <Alert>{error}</Alert>}
      {loading && !data ? <Spinner /> : (
        <Card className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead className="text-left text-[10px] uppercase tracking-wider text-velvet-muted border-b border-velvet-line"><tr><th className="p-4">Product</th><th className="p-4">Category</th><th className="p-4">Price</th><th className="p-4">Stock</th><th className="p-4">Flags</th><th className="p-4 text-right">Actions</th></tr></thead>
            <tbody className="divide-y divide-velvet-line">
              {(data?.items || []).map((p) => (
                <tr key={p._id} className="hover:bg-velvet-lavender/30">
                  <td className="p-4"><div className="flex items-center gap-3 min-w-[220px]"><img src={p.images?.[0]?.url || '/logo/215344079_padded_logo.png'} alt="" className="w-11 h-11 rounded-lg object-cover bg-velvet-lavender" /><div><p className="font-semibold text-velvet-ink">{p.title}</p><p className="text-velvet-muted">{p.hasVariants ? `${p.variantCount} variants` : p.sku || ''}</p></div></div></td>
                  <td className="p-4 text-velvet-muted">{p.petType?.name} › {p.subcategory?.name || p.category?.name}</td>
                  <td className="p-4 font-semibold">{p.priceFrom ? `From ${formatPrice(p.priceFrom)}` : formatPrice(p.price)}</td>
                  <td className="p-4">{p.inventory === 0 ? <StatusPill tone="bad">Sold out</StatusPill> : p.lowStock ? <StatusPill tone="warn">{p.inventory} left</StatusPill> : <span>{p.inventory}</span>}</td>
                  <td className="p-4 space-x-1">{p.isFeatured && <StatusPill>Featured</StatusPill>}{p.isBestseller && <StatusPill tone="good">Bestseller</StatusPill>}</td>
                  <td className="p-4"><div className="flex justify-end gap-3"><Link to={`/admin/products/${p._id}/edit`} className="text-velvet-purple font-semibold inline-flex items-center gap-1 hover:underline"><Pencil className="w-3.5 h-3.5" />Edit</Link><button type="button" onClick={() => remove(p)} className="text-red-600 inline-flex items-center gap-1 hover:underline"><Trash2 className="w-3.5 h-3.5" />Delete</button></div></td>
                </tr>
              ))}
              {data?.items?.length === 0 && <tr><td colSpan={6} className="p-10 text-center text-velvet-muted">No products found.</td></tr>}
            </tbody>
          </table>
        </Card>
      )}
      <Pager page={data?.page || 1} totalPages={data?.totalPages || 1} onPage={setPage} />

      <Card className="p-4 mt-6 text-xs text-velvet-muted space-y-2">
        <p><strong className="text-velvet-ink">Inactive products</strong> are hidden from this list (the API only exposes active products). To edit one, paste its product ID:</p>
        <form onSubmit={(e) => { e.preventDefault(); if (openId.trim()) navigate(`/admin/products/${openId.trim()}/edit`); }} className="flex gap-2 max-w-md"><input className={inputCls} value={openId} onChange={(e) => setOpenId(e.target.value)} placeholder="Product ID" aria-label="Product ID" /><Btn variant="outline" type="submit">Open</Btn></form>
      </Card>
    </>
  );
}
