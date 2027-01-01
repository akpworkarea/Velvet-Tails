// Stock editor for every product (hidden ones too). Search and filters run on the server across all pages.
// Typed numbers are kept while searching or changing page, and saved together.
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Boxes, Search } from 'lucide-react';
import api, { errMsg } from '@/services/api';
import useFetch from '@/hooks/useFetch';
import usePageTitle from '@/hooks/usePageTitle';
import { toast } from '@/utils/toast';
import { cn } from '@/utils/cn';
import { PageHeader, Card, Btn, Alert, Pager, StatusPill, EmptyState, Spinner } from './ui/kit';
import { inputCls } from './ui/helpers';
import useLayout from './bulk-import/useLayout';
import ActionBar from './bulk-import/ActionBar';

const FILTERS = [['all', 'All'], ['low', 'Low stock'], ['out', 'Out of stock']];
const NO_IMAGE = '/logo/215344079_padded_logo.png';
const link = 'inline-flex min-h-[44px] md:min-h-[32px] items-center font-bold text-velvet-purple hover:underline';

const pill = (n) =>
  n === 0 ? <StatusPill tone="bad">0</StatusPill> : n <= 5 ? <StatusPill tone="warn">{n}</StatusPill> : <span className="tabular-nums font-semibold">{n}</span>;

/** one editable line per variant, or one for a product without variants */
const linesOf = (p) =>
  p.hasVariants
    ? p.variants.map((v) => ({ key: `${p._id}:${v.id}`, id: p._id, variantId: v.id, title: p.title, label: v.label, sku: v.sku, stock: v.inventory, hidden: !v.isActive }))
    : [{ key: p._id, id: p._id, title: p.title, label: '', sku: '', stock: p.inventory, hidden: false }];

export default function AdminInventory() {
  usePageTitle('Inventory · Admin');
  const { mobile, tablet, desktop } = useLayout();
  const [text, setText] = useState('');
  const [query, setQuery] = useState({ q: '', stock: 'all', page: 1 });
  const [edits, setEdits] = useState({}); // key -> { line, value }
  const [rowErrors, setRowErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  // search as you type, after a short pause
  useEffect(() => {
    const t = setTimeout(() => setQuery((s) => (s.q === text.trim() ? s : { ...s, q: text.trim(), page: 1 })), 300);
    return () => clearTimeout(t);
  }, [text]);

  const { data, loading, error: loadError, reload } = useFetch(
    async () => (await api.get('/admin/inventory', { params: { q: query.q || undefined, stock: query.stock, page: query.page, limit: 20 } })).data,
    `inv:${query.q}:${query.stock}:${query.page}`
  );

  const dirty = Object.values(edits);
  const invalid = dirty.filter((e) => !/^\d+$/.test(e.value));

  useEffect(() => {
    if (!dirty.length) return undefined;
    const warn = (e) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty.length]);

  const change = (line, value) =>
    setEdits((all) => {
      const next = { ...all };
      if (value === '' || value === String(line.stock)) delete next[line.key];
      else next[line.key] = { line, value };
      return next;
    });

  const save = async () => {
    setBusy(true);
    setError('');
    setRowErrors({});
    const sent = Object.values(edits);
    try {
      const { data: res } = await api.post('/admin/inventory', {
        updates: sent.map(({ line, value }) => ({ id: line.id, ...(line.variantId ? { variantId: line.variantId } : {}), inventory: Number(value) })),
      });
      const failed = {};
      (res.errors || []).forEach((e) =>
        sent.filter(({ line }) => line.id === e.id && (!e.variantId || line.variantId === e.variantId)).forEach(({ line }) => (failed[line.key] = e.error))
      );
      setRowErrors(failed);
      // keep what could not be saved, so it can be corrected
      setEdits((all) => Object.fromEntries(Object.entries(all).filter(([key]) => failed[key])));
      toast[res.errors?.length ? 'info' : 'success'](res.summary);
      reload();
    } catch (e) {
      setError(errMsg(e));
    } finally {
      setBusy(false);
    }
  };

  const input = (line) => (
    <span className="block">
      <input
        className={cn(inputCls, 'tabular-nums', !mobile && '!w-24 md:!min-h-[36px] !py-1', edits[line.key] && '!border-velvet-purple !bg-velvet-lavender')}
        type="number"
        min="0"
        step="1"
        aria-label={`New stock for ${line.title} ${line.label}`.trim()}
        aria-invalid={!!rowErrors[line.key]}
        value={edits[line.key]?.value ?? ''}
        placeholder={String(line.stock)}
        onChange={(e) => change(line, e.target.value)}
      />
      {rowErrors[line.key] && <span role="alert" className="block mt-1 text-xs font-bold text-red-700">{rowErrors[line.key]}</span>}
    </span>
  );

  const name = (p) => (
    <span className="flex items-start gap-3 min-w-0">
      <img src={p.image || NO_IMAGE} alt="" className="w-11 h-11 shrink-0 rounded-console border border-velvet-line object-cover bg-velvet-lavender" />
      <span className="min-w-0">
        <Link to={`/admin/products/${p._id}`} className="block break-words font-bold text-velvet-ink hover:text-velvet-purple">{p.title}</Link>
        <span className="flex flex-wrap items-center gap-1.5 text-xs text-velvet-muted">
          {p.productCode}
          {p.hasVariants && <span>· total {p.inventory}</span>}
          {!p.isActive && <StatusPill tone="bad">Hidden</StatusPill>}
        </span>
      </span>
    </span>
  );

  const variantName = (line) => (
    <>
      <span className="font-semibold">{line.label || '—'}</span>
      {line.hidden && <span className="ml-1.5 text-xs text-velvet-muted">(hidden)</span>}
      {line.sku && <span className="block text-[11px] text-velvet-muted break-all">{line.sku}</span>}
    </>
  );

  const items = data?.items || [];

  return (
    <>
      <PageHeader title="Inventory">Search every product and edit stock. Variant products show one line per variant.</PageHeader>
      {(error || loadError) && <Alert className="mb-4">{error || loadError}</Alert>}

      <div className="mb-3 flex flex-col md:flex-row md:items-center gap-3">
        <label className="relative block flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-velvet-muted" aria-hidden="true" />
          <input type="search" className={cn(inputCls, '!pl-9')} aria-label="Search all products" placeholder="Search name, product code or SKU" value={text} onChange={(e) => setText(e.target.value)} />
        </label>
        <div className="flex gap-2 overflow-x-auto" role="group" aria-label="Filter by stock">
          {FILTERS.map(([value, title]) => (
            <button
              key={value}
              type="button"
              aria-pressed={query.stock === value}
              onClick={() => setQuery((s) => ({ ...s, stock: value, page: 1 }))}
              className={cn('min-h-[44px] md:min-h-[38px] shrink-0 whitespace-nowrap rounded-full border px-4 text-[13px] font-bold', query.stock === value ? 'border-velvet-purple bg-velvet-purple text-white' : 'border-velvet-line bg-white text-velvet-plum')}
            >
              {title} <span className="tabular-nums">{data?.counts?.[value] ?? ''}</span>
            </button>
          ))}
        </div>
      </div>

      {loading && !data ? (
        <Spinner />
      ) : !items.length ? (
        <EmptyState icon={Boxes} title={query.q || query.stock !== 'all' ? 'No products match.' : 'No products yet.'} />
      ) : desktop ? (
        <div className="rounded-console-lg border border-velvet-line bg-white shadow-console">
          <table className="w-full table-fixed text-[13px] border-collapse">
            <caption className="sr-only">Stock by product and variant</caption>
            <thead>
              <tr>
                {[['Product', '40%'], ['Variant', '26%'], ['Current', 90], ['New stock', 150], ['', 70]].map(([h, width]) => (
                  <th key={h} scope="col" style={{ width }} className="sticky top-0 z-10 bg-velvet-lavender px-3 py-3 text-left text-[11px] font-extrabold uppercase tracking-wider text-velvet-muted">{h}</th>
                ))}
              </tr>
            </thead>
            {items.map((p) => {
              const lines = linesOf(p);
              return (
                <tbody key={p._id} className="border-t border-velvet-line">
                  {lines.map((line, i) => (
                    <tr key={line.key} className="hover:bg-velvet-lavender/40">
                      {i === 0 && <td rowSpan={lines.length} className="px-3 py-3 align-top">{name(p)}</td>}
                      <td className="px-3 py-2">{variantName(line)}</td>
                      <td className="px-3 py-2">{pill(line.stock)}</td>
                      <td className="px-3 py-2">{input(line)}</td>
                      {i === 0 && <td rowSpan={lines.length} className="px-3 py-3 align-top"><Link to={`/admin/products/${p._id}`} className={link}>View</Link></td>}
                    </tr>
                  ))}
                </tbody>
              );
            })}
          </table>
        </div>
      ) : (
        <ul className={cn('list-none m-0 p-0 grid gap-3', tablet && 'grid-cols-2 items-start')}>
          {items.map((p) => (
            <li key={p._id} className="min-w-0">
              <Card className="p-3 text-[13px]">
                {name(p)}
                <ul className="list-none m-0 mt-2 p-0 divide-y divide-velvet-line border-t border-velvet-line">
                  {linesOf(p).map((line) => (
                    <li key={line.key} className="py-2 flex flex-wrap items-center gap-2">
                      <span className="min-w-0 flex-1">{p.hasVariants ? variantName(line) : <span className="font-semibold">Stock</span>}</span>
                      {pill(line.stock)}
                      <span className={mobile ? 'w-full' : ''}>{input(line)}</span>
                    </li>
                  ))}
                </ul>
                <Link to={`/admin/products/${p._id}`} className={link}>View product</Link>
              </Card>
            </li>
          ))}
        </ul>
      )}

      <Pager page={data?.page || 1} totalPages={data?.totalPages || 1} onPage={(page) => setQuery((s) => ({ ...s, page }))} />

      {dirty.length > 0 && (
        <ActionBar>
          <span className="text-[13px] font-bold text-velvet-plum">
            {dirty.length} unsaved change{dirty.length === 1 ? '' : 's'}
            {invalid.length > 0 && <span className="block text-red-700">Use whole numbers, 0 or more.</span>}
          </span>
          <span className="flex gap-2">
            <Btn variant="outline" onClick={() => { setEdits({}); setRowErrors({}); }}>Clear</Btn>
            <Btn busy={busy} disabled={invalid.length > 0} onClick={save}>Save all</Btn>
          </span>
        </ActionBar>
      )}
    </>
  );
}
