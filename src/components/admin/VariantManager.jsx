// Colour / size variants (guide §9.6). Every endpoint answers { variants, productInventory }.
import React, { useCallback, useEffect, useState } from 'react';
import { Plus, Trash2, Save, Grid3x3 } from 'lucide-react';
import api, { errMsg } from '@/services/api';
import { paiseToRupees, rupeesToNumber } from '@/utils/formatters';
import { toast } from '@/utils/toast';
import { Card, Btn, Field, Alert, Spinner, Modal } from './ui/kit';
import { inputCls } from './ui/helpers';

const toRow = (v) => ({
  id: v.id, sku: v.sku || '', colorName: v.color?.name || '', colorHex: v.color?.hex || '#5C3975', sizeLabel: v.size?.label || '', sizeRange: v.size?.range || '',
  price: paiseToRupees(v.price), originalPrice: paiseToRupees(v.originalPrice), inventory: String(v.inventory ?? 0), imagePublicId: v.imagePublicId || '', isActive: v.isActive !== false,
});

const body = (r, { forCreate = false } = {}) => {
  const out = {
    price: rupeesToNumber(r.price), originalPrice: rupeesToNumber(r.originalPrice),
    inventory: Number(r.inventory || 0), isActive: r.isActive, imagePublicId: r.imagePublicId || null,
  };
  if (r.sku) out.sku = r.sku.trim();
  if (r.colorName.trim()) { out.colorName = r.colorName.trim(); out.colorHex = r.colorHex; } else if (!forCreate) out.colorName = null;
  if (r.sizeLabel.trim()) { out.sizeLabel = r.sizeLabel.trim(); out.sizeRange = r.sizeRange.trim(); } else if (!forCreate) out.sizeLabel = null;
  return out;
};

export default function VariantManager({ productId, images = [], onInventoryChange }) {
  const [rows, setRows] = useState(null);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState('');
  const [adding, setAdding] = useState(false);
  const [gen, setGen] = useState(false);
  const base = `/admin/products/${productId}/variants`;

  const apply = useCallback((data) => { setRows(data.variants.map(toRow)); onInventoryChange?.(data.productInventory, data.variants.length); }, [onInventoryChange]);
  useEffect(() => { api.get(base).then(({ data }) => apply(data)).catch((e) => { setRows([]); setError(errMsg(e)); }); }, [base, apply]);

  const set = (id, k, v) => setRows((rs) => rs.map((r) => (r.id === id ? { ...r, [k]: v } : r)));
  const save = async (r) => {
    setBusyId(r.id); setError('');
    try { const { data } = await api.put(`${base}/${r.id}`, body(r)); apply(data); toast.success('Variant saved'); } catch (e) { setError(errMsg(e)); } finally { setBusyId(''); }
  };
  const remove = async (r) => {
    if (!window.confirm('Delete this variant?')) return;
    setBusyId(r.id);
    try { const { data } = await api.delete(`${base}/${r.id}`); apply(data); } catch (e) { setError(errMsg(e)); } finally { setBusyId(''); }
  };

  if (!rows) return <Spinner />;
  const cell = `${inputCls} !py-2 !text-xs`;

  return (
    <Card className="p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div><h2 className="font-display font-bold text-lg">Variants</h2><p className="text-xs text-velvet-muted">Colour and/or size options. Stock is tracked per variant. Empty price = product price.</p></div>
        <div className="flex gap-2"><Btn variant="outline" onClick={() => setGen(true)}><Grid3x3 className="w-4 h-4" />Generate grid</Btn><Btn onClick={() => setAdding(true)}><Plus className="w-4 h-4" />Add</Btn></div>
      </div>
      {error && <Alert onClose={() => setError('')}>{error}</Alert>}

      {rows.length === 0 ? <p className="text-xs text-velvet-muted py-6 text-center">No variants. The product uses its own stock.</p> : (
        <div className="overflow-x-auto"><table className="w-full text-xs min-w-[900px]">
          <thead className="text-left text-[10px] uppercase tracking-wider text-velvet-muted"><tr><th className="p-2">Colour</th><th className="p-2">Size</th><th className="p-2">Price ₹</th><th className="p-2">MRP ₹</th><th className="p-2">Stock</th><th className="p-2">Image</th><th className="p-2">SKU</th><th className="p-2">Active</th><th /></tr></thead>
          <tbody className="divide-y divide-velvet-line">
            {rows.map((r) => (
              <tr key={r.id} className={r.isActive ? '' : 'opacity-60'}>
                <td className="p-2"><div className="flex items-center gap-1.5"><input type="color" aria-label="Colour" value={r.colorHex} onChange={(e) => set(r.id, 'colorHex', e.target.value.toUpperCase())} className="w-8 h-8 rounded border border-velvet-line p-0.5 bg-white" /><input className={cell} value={r.colorName} onChange={(e) => set(r.id, 'colorName', e.target.value)} placeholder="Royal Purple" /></div></td>
                <td className="p-2"><div className="flex gap-1.5"><input className={`${cell} w-16`} value={r.sizeLabel} onChange={(e) => set(r.id, 'sizeLabel', e.target.value)} placeholder="M" /><input className={cell} value={r.sizeRange} onChange={(e) => set(r.id, 'sizeRange', e.target.value)} placeholder='8" – 11"' /></div></td>
                <td className="p-2"><input className={`${cell} w-24`} type="number" min="0" step="0.01" value={r.price} onChange={(e) => set(r.id, 'price', e.target.value)} placeholder="default" /></td>
                <td className="p-2"><input className={`${cell} w-24`} type="number" min="0" step="0.01" value={r.originalPrice} onChange={(e) => set(r.id, 'originalPrice', e.target.value)} /></td>
                <td className="p-2"><input className={`${cell} w-20`} type="number" min="0" step="1" value={r.inventory} onChange={(e) => set(r.id, 'inventory', e.target.value)} /></td>
                <td className="p-2"><select className={cell} value={r.imagePublicId} onChange={(e) => set(r.id, 'imagePublicId', e.target.value)}><option value="">—</option>{images.map((im, i) => <option key={im.publicId} value={im.publicId}>Image {i + 1}</option>)}</select></td>
                <td className="p-2"><input className={`${cell} w-36`} value={r.sku} onChange={(e) => set(r.id, 'sku', e.target.value)} /></td>
                <td className="p-2"><input type="checkbox" aria-label="Active" checked={r.isActive} onChange={(e) => set(r.id, 'isActive', e.target.checked)} className="w-4 h-4 accent-velvet-purple" /></td>
                <td className="p-2"><div className="flex gap-1.5"><Btn busy={busyId === r.id} onClick={() => save(r)} className="!px-3" aria-label="Save variant"><Save className="w-3.5 h-3.5" /></Btn><Btn variant="dangerOutline" onClick={() => remove(r)} className="!px-3" aria-label="Delete variant"><Trash2 className="w-3.5 h-3.5" /></Btn></div></td>
              </tr>
            ))}
          </tbody>
        </table></div>
      )}

      <AddVariant open={adding} onClose={() => setAdding(false)} base={base} images={images} onDone={(d) => { apply(d); setAdding(false); }} />
      <GenerateGrid open={gen} onClose={() => setGen(false)} base={base} onDone={(d) => { apply(d); setGen(false); }} />
    </Card>
  );
}

function AddVariant({ open, onClose, base, images, onDone }) {
  const [r, setR] = useState({ ...toRow({}), inventory: '0' });
  const [state, setState] = useState({ busy: false, error: '' });
  const set = (k) => (e) => setR((p) => ({ ...p, [k]: e.target.value }));
  const submit = async (e) => {
    e.preventDefault();
    if (!r.colorName.trim() && !r.sizeLabel.trim()) return setState({ busy: false, error: 'A variant needs a colour and/or a size.' });
    setState({ busy: true, error: '' });
    try { const { data } = await api.post(base, body(r, { forCreate: true })); setR({ ...toRow({}), inventory: '0' }); setState({ busy: false, error: '' }); onDone(data); } catch (err) { setState({ busy: false, error: errMsg(err) }); }
  };
  return (
    <Modal open={open} onClose={onClose} title="Add variant">
      <form onSubmit={submit} className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <Field label="Colour name"><input className={inputCls} value={r.colorName} onChange={set('colorName')} placeholder="Royal Purple" /></Field>
          <Field label="Colour"><input type="color" value={r.colorHex} onChange={set('colorHex')} className="h-10 w-full rounded-lg border border-velvet-line p-1 bg-white" /></Field>
          <Field label="Size label"><input className={inputCls} value={r.sizeLabel} onChange={set('sizeLabel')} placeholder="M" /></Field>
          <Field label="Size range"><input className={inputCls} value={r.sizeRange} onChange={set('sizeRange')} placeholder='8" – 11"' /></Field>
          <Field label="Price (₹)" hint="Empty = product price"><input className={inputCls} type="number" min="0" step="0.01" value={r.price} onChange={set('price')} /></Field>
          <Field label="MRP (₹)"><input className={inputCls} type="number" min="0" step="0.01" value={r.originalPrice} onChange={set('originalPrice')} /></Field>
          <Field label="Stock"><input className={inputCls} type="number" min="0" step="1" value={r.inventory} onChange={set('inventory')} /></Field>
          <Field label="Gallery image"><select className={inputCls} value={r.imagePublicId} onChange={set('imagePublicId')}><option value="">None</option>{images.map((im, i) => <option key={im.publicId} value={im.publicId}>Image {i + 1}</option>)}</select></Field>
          <Field label="SKU" hint="Auto-generated if empty" className="col-span-2"><input className={inputCls} value={r.sku} onChange={set('sku')} /></Field>
        </div>
        {state.error && <Alert>{state.error}</Alert>}
        <Btn type="submit" busy={state.busy}>Add variant</Btn>
      </form>
    </Modal>
  );
}

function GenerateGrid({ open, onClose, base, onDone }) {
  const [colors, setColors] = useState([{ name: '', hex: '#5C3975' }]);
  const [sizes, setSizes] = useState([{ label: '', range: '' }]);
  const [stock, setStock] = useState('10');
  const [state, setState] = useState({ busy: false, error: '' });
  const cs = colors.filter((c) => c.name.trim()); const ss = sizes.filter((s) => s.label.trim());
  const combos = (cs.length ? cs : [null]).flatMap((c) => (ss.length ? ss : [null]).map((s) => ({ c, s }))).filter((x) => x.c || x.s);

  const submit = async () => {
    if (!combos.length) return setState({ busy: false, error: 'Add at least one colour or size.' });
    if (combos.length > 50) return setState({ busy: false, error: 'Maximum 50 variants per request.' });
    setState({ busy: true, error: '' });
    const variants = combos.map(({ c, s }) => ({ ...(c ? { colorName: c.name.trim(), colorHex: c.hex } : {}), ...(s ? { sizeLabel: s.label.trim(), sizeRange: s.range.trim() } : {}), inventory: Number(stock || 0) }));
    try { const { data } = await api.post(base, { variants }); setState({ busy: false, error: '' }); onDone(data); } catch (e) { setState({ busy: false, error: errMsg(e) }); }
  };

  return (
    <Modal open={open} onClose={onClose} title="Generate colour × size grid" wide>
      <div className="grid md:grid-cols-2 gap-6 text-xs">
        <div className="space-y-2"><p className="font-bold uppercase tracking-wider text-[10px] text-velvet-muted">Colours</p>
          {colors.map((c, i) => <div key={i} className="flex gap-2"><input type="color" aria-label="Colour" value={c.hex} onChange={(e) => setColors((a) => a.map((x, j) => (j === i ? { ...x, hex: e.target.value.toUpperCase() } : x)))} className="w-10 h-10 rounded border border-velvet-line p-0.5" /><input className={inputCls} placeholder="Name" value={c.name} onChange={(e) => setColors((a) => a.map((x, j) => (j === i ? { ...x, name: e.target.value } : x)))} /></div>)}
          <Btn variant="ghost" onClick={() => setColors((a) => [...a, { name: '', hex: '#999999' }])}>+ colour</Btn></div>
        <div className="space-y-2"><p className="font-bold uppercase tracking-wider text-[10px] text-velvet-muted">Sizes</p>
          {sizes.map((s, i) => <div key={i} className="flex gap-2"><input className={`${inputCls} w-20`} placeholder="M" value={s.label} onChange={(e) => setSizes((a) => a.map((x, j) => (j === i ? { ...x, label: e.target.value } : x)))} /><input className={inputCls} placeholder='Range e.g. 8" – 11"' value={s.range} onChange={(e) => setSizes((a) => a.map((x, j) => (j === i ? { ...x, range: e.target.value } : x)))} /></div>)}
          <Btn variant="ghost" onClick={() => setSizes((a) => [...a, { label: '', range: '' }])}>+ size</Btn></div>
      </div>
      <div className="flex flex-wrap items-end gap-4 mt-6">
        <Field label="Starting stock per variant"><input className={`${inputCls} w-32`} type="number" min="0" value={stock} onChange={(e) => setStock(e.target.value)} /></Field>
        <p className="text-xs text-velvet-muted pb-2.5">Creates <strong className="text-velvet-ink">{combos.length}</strong> variants</p>
        <Btn onClick={submit} busy={state.busy} className="ml-auto">Create variants</Btn>
      </div>
      {state.error && <div className="mt-3"><Alert>{state.error}</Alert></div>}
    </Modal>
  );
}
