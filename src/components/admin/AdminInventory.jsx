// Bulk stock editor – POST /api/admin/inventory (partial success is normal) – guide §9.5
import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { errMsg } from '@/services/api';
import useFetch from '@/hooks/useFetch';
import usePageTitle from '@/hooks/usePageTitle';
import { toast } from '@/utils/toast';
import { PageHeader, Card, Btn, Spinner, Alert, Pager, StatusPill } from './ui/kit';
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
    const rows = await Promise.all(list.items.map(async (p) => {
      if (!p.hasVariants) return [{ key: p._id, id: p._id, title: p.title, label: '', stock: p.inventory, image: p.images?.[0]?.url, slug: p._id }];
      try {
        const { data: v } = await api.get(`/admin/products/${p._id}/variants`);
        return v.variants.map((x) => ({ key: `${p._id}:${x.id}`, id: p._id, variantId: x.id, title: p.title, label: [x.color?.name, x.size?.label].filter(Boolean).join(' / '), stock: x.inventory, image: p.images?.[0]?.url, slug: p._id }));
      } catch { return []; }
    }));
    return { rows: rows.flat(), totalPages: list.totalPages, page: list.page };
  }, `inv:${page}`);

  const dirty = useMemo(() => Object.entries(edits).filter(([k, v]) => v !== '' && data?.rows.find((r) => r.key === k && String(r.stock) !== String(v))), [edits, data]);

  const save = async () => {
    setBusy(true); setError(''); setRowErrors({});
    const updates = dirty.map(([k, v]) => { const r = data.rows.find((x) => x.key === k); return { id: r.id, ...(r.variantId ? { variantId: r.variantId } : {}), inventory: Number(v) }; });
    try {
      const { data: res } = await api.post('/admin/inventory', { updates });
      const errs = {};
      (res.errors || []).forEach((e) => { const row = data.rows.find((r) => r.id === e.id && (!e.variantId || r.variantId === e.variantId)); errs[row?.key || e.id] = e.error; });
      setRowErrors(errs);
      toast[res.errors?.length ? 'info' : 'success'](res.summary);
      setEdits({}); reload();
    } catch (e) { setError(errMsg(e)); } finally { setBusy(false); }
  };

  return (
    <>
      <PageHeader title="Inventory" actions={<Btn onClick={save} busy={busy} disabled={!dirty.length}>Save {dirty.length || ''} change{dirty.length === 1 ? '' : 's'}</Btn>}>Edit stock levels inline. Variant products show one row per variant.</PageHeader>
      {error && <Alert>{error}</Alert>}
      {loading && !data ? <Spinner /> : (
        <Card className="overflow-x-auto"><table className="w-full text-xs">
          <thead className="text-left text-[10px] uppercase tracking-wider text-velvet-muted border-b border-velvet-line"><tr><th className="p-4">Product</th><th className="p-4">Variant</th><th className="p-4">Current</th><th className="p-4">New stock</th></tr></thead>
          <tbody className="divide-y divide-velvet-line">
            {(data?.rows || []).map((r) => (
              <tr key={r.key}>
                <td className="p-4"><div className="flex items-center gap-3"><img src={r.image || '/logo/215344079_padded_logo.png'} alt="" className="w-10 h-10 rounded-lg object-cover bg-velvet-lavender" /><Link to={`/admin/products/${r.id}/edit`} className="font-semibold hover:text-velvet-purple">{r.title}</Link></div></td>
                <td className="p-4 text-velvet-muted">{r.label || '—'}</td>
                <td className="p-4">{r.stock === 0 ? <StatusPill tone="bad">0</StatusPill> : r.stock <= 5 ? <StatusPill tone="warn">{r.stock}</StatusPill> : r.stock}</td>
                <td className="p-4"><input className={`${inputCls} !w-24 !py-1.5`} type="number" min="0" step="1" aria-label={`New stock for ${r.title} ${r.label}`} value={edits[r.key] ?? ''} placeholder={String(r.stock)} onChange={(e) => setEdits((s) => ({ ...s, [r.key]: e.target.value }))} />{rowErrors[r.key] && <p role="alert" className="text-[11px] text-red-600 mt-1">{rowErrors[r.key]}</p>}</td>
              </tr>
            ))}
          </tbody>
        </table></Card>
      )}
      <Pager page={data?.page || 1} totalPages={data?.totalPages || 1} onPage={(p) => { setEdits({}); setPage(p); }} />
    </>
  );
}
