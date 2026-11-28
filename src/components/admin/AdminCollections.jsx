// Collections (rule-based or manual) – guide §9.8
import React, { useState } from 'react';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import api, { errMsg } from '@/services/api';
import useFetch from '@/hooks/useFetch';
import usePageTitle from '@/hooks/usePageTitle';
import { toast } from '@/utils/toast';
import { PageHeader, Card, Btn, Field, Toggle, Alert, Spinner, Modal, StatusPill } from './ui/kit';
import { inputCls, toFormData } from './ui/helpers';

const RULE_KEYS = ['pet', 'category', 'subcategory', 'group', 'badge', 'tag', 'lifeStage', 'material', 'size', 'color', 'minPrice', 'maxPrice', 'featured', 'availability'];
const toLocal = (iso) => (iso ? new Date(iso).toISOString().slice(0, 16) : '');

function CollectionModal({ open, onClose, item, onSaved }) {
  const [f, setF] = useState(() => ({ name: item?.name || '', slug: item?.slug || '', description: item?.description || '', eyebrow: item?.eyebrow || '', badgeLabel: item?.badgeLabel || '', type: item?.type || 'rule', rulesText: item?.rules ? JSON.stringify(item.rules, null, 2) : '{\n  "badge": "sale"\n}', productIds: (item?.productIds || []).map(String), sortOrder: item?.sortOrder ?? 0, showInMenu: !!item?.showInMenu, showOnHome: !!item?.showOnHome, isActive: item?.isActive !== false, startsAt: toLocal(item?.startsAt), endsAt: toLocal(item?.endsAt), removeImage: false }));
  const [file, setFile] = useState(null);
  const [state, setState] = useState({ busy: false, error: '' });
  const [pick, setPick] = useState('');
  const set = (k) => (e) => setF((p) => ({ ...p, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    const body = { name: f.name.trim(), description: f.description, eyebrow: f.eyebrow, badgeLabel: f.badgeLabel, type: f.type, sortOrder: Number(f.sortOrder || 0), showInMenu: f.showInMenu, showOnHome: f.showOnHome, isActive: f.isActive };
    if (f.slug) body.slug = f.slug.trim();
    if (f.startsAt) body.startsAt = new Date(f.startsAt).toISOString(); else if (item?.startsAt) body.startsAt = '';
    if (f.endsAt) body.endsAt = new Date(f.endsAt).toISOString(); else if (item?.endsAt) body.endsAt = '';
    if (f.type === 'rule') {
      try { const rules = JSON.parse(f.rulesText || '{}'); const bad = Object.keys(rules).filter((k) => !RULE_KEYS.includes(k)); if (bad.length) return setState({ busy: false, error: `Unknown rule “${bad[0]}”. Allowed: ${RULE_KEYS.join(', ')}` }); body.rules = rules; } catch { return setState({ busy: false, error: 'Rules must be valid JSON.' }); }
    } else body.productIds = f.productIds;
    if (item && f.removeImage) body.removeImage = true;
    if (file) body.image = file;
    setState({ busy: true, error: '' });
    try { const fd = toFormData(body); if (item) await api.put(`/admin/collections/${item.id || item._id}`, fd); else await api.post('/admin/collections', fd); toast.success('Collection saved'); onSaved(); onClose(); } catch (err) { setState({ busy: false, error: errMsg(err) }); }
  };

  return (
    <Modal open={open} onClose={onClose} title={item ? 'Edit collection' : 'New collection'} wide>
      <form onSubmit={submit} className="space-y-4">
        <div className="grid sm:grid-cols-2 gap-4">
          <Field label="Name *"><input className={inputCls} value={f.name} onChange={set('name')} maxLength={80} required /></Field>
          <Field label="Slug"><input className={inputCls} value={f.slug} onChange={set('slug')} /></Field>
          <Field label="Eyebrow"><input className={inputCls} value={f.eyebrow} onChange={set('eyebrow')} maxLength={60} placeholder="COLLECTION 01" /></Field>
          <Field label="Badge label"><input className={inputCls} value={f.badgeLabel} onChange={set('badgeLabel')} maxLength={30} placeholder="Up to 30%" /></Field>
        </div>
        <Field label="Description"><textarea className={inputCls} rows={2} maxLength={500} value={f.description} onChange={set('description')} /></Field>
        <Field label="Type"><select className={inputCls} value={f.type} onChange={set('type')}><option value="rule">Rule-based (auto-updating)</option><option value="manual">Manual (hand-picked)</option></select></Field>
        {f.type === 'rule' ? (
          <Field label="Rules (JSON)" hint={`Allowed keys: ${RULE_KEYS.join(', ')}. minPrice / maxPrice are in PAISE.`}><textarea className={`${inputCls} font-mono text-xs`} rows={5} value={f.rulesText} onChange={set('rulesText')} /></Field>
        ) : (
          <Field label="Products (in display order)" hint="Add product IDs">
            <div className="flex gap-2"><input className={inputCls} value={pick} onChange={(e) => setPick(e.target.value)} placeholder="Product ID" /><Btn variant="outline" onClick={() => { if (pick.trim()) { setF((p) => ({ ...p, productIds: [...p.productIds, pick.trim()] })); setPick(''); } }}>Add</Btn></div>
            <ul className="mt-2 space-y-1">{f.productIds.map((id, i) => <li key={`${id}-${i}`} className="flex items-center gap-2 text-xs"><span className="w-5 text-velvet-muted">{i + 1}.</span><code className="flex-1 truncate">{id}</code><button type="button" aria-label="Move up" disabled={i === 0} onClick={() => setF((p) => { const a = [...p.productIds]; [a[i - 1], a[i]] = [a[i], a[i - 1]]; return { ...p, productIds: a }; })}>↑</button><button type="button" aria-label="Remove" onClick={() => setF((p) => ({ ...p, productIds: p.productIds.filter((_, j) => j !== i) }))} className="text-red-600">✕</button></li>)}</ul>
          </Field>
        )}
        <div className="grid sm:grid-cols-3 gap-4"><Field label="Sort order"><input className={inputCls} type="number" value={f.sortOrder} onChange={set('sortOrder')} /></Field><Field label="Starts"><input className={inputCls} type="datetime-local" value={f.startsAt} onChange={set('startsAt')} /></Field><Field label="Ends"><input className={inputCls} type="datetime-local" value={f.endsAt} onChange={set('endsAt')} /></Field></div>
        <div className="flex flex-wrap gap-6"><Toggle checked={f.showInMenu} onChange={(v) => setF((p) => ({ ...p, showInMenu: v }))} label="Show in mega menu" /><Toggle checked={f.showOnHome} onChange={(v) => setF((p) => ({ ...p, showOnHome: v }))} label="Show on home page" /><Toggle checked={f.isActive} onChange={(v) => setF((p) => ({ ...p, isActive: v }))} label="Active" /></div>
        <Field label="Image (≤ 8 MB)">{item?.image?.url && !f.removeImage && <img src={item.image.url} alt="" className="w-24 h-16 rounded-lg object-cover mb-2" />}<input type="file" accept="image/*" onChange={(e) => setFile(e.target.files[0] || null)} className="text-xs" />{item?.image?.url && <div className="mt-2"><Toggle checked={f.removeImage} onChange={(v) => setF((p) => ({ ...p, removeImage: v }))} label="Remove current image" /></div>}</Field>
        {state.error && <Alert>{state.error}</Alert>}
        <Btn type="submit" busy={state.busy}>Save collection</Btn>
      </form>
    </Modal>
  );
}

export default function AdminCollections() {
  usePageTitle('Collections · Admin');
  const { data, loading, error, reload } = useFetch(async () => (await api.get('/admin/collections')).data.collections, 'adm-col');
  const [modal, setModal] = useState(null);
  const remove = async (c) => { if (!window.confirm(`Delete “${c.name}”?`)) return; try { await api.delete(`/admin/collections/${c.id || c._id}`); toast.success('Deleted'); reload(); } catch (e) { toast.error(errMsg(e)); } };

  return (
    <>
      <PageHeader title="Collections" actions={<Btn onClick={() => setModal({})}><Plus className="w-4 h-4" />New collection</Btn>}>Curated edits shown in the menu, on the home page and at /collections/:slug.</PageHeader>
      {error && <Alert>{error}</Alert>}
      {loading && !data ? <Spinner /> : (
        <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {(data || []).map((c) => (
            <Card key={c.id || c._id} className="overflow-hidden">
              <div className="h-28 bg-velvet-lavender">{c.image?.url && <img src={c.image.url} alt="" className="w-full h-full object-cover" />}</div>
              <div className="p-4 space-y-2">
                <div className="flex items-start justify-between gap-2"><div><p className="font-display font-bold">{c.name}</p><p className="text-[11px] text-velvet-muted">/collections/{c.slug} · {c.productCount} products</p></div>{!c.isActive && <StatusPill tone="warn">Off</StatusPill>}</div>
                <div className="flex flex-wrap gap-1.5"><StatusPill>{c.type}</StatusPill>{c.showInMenu && <StatusPill tone="good">Menu</StatusPill>}{c.showOnHome && <StatusPill tone="good">Home</StatusPill>}</div>
                <div className="flex gap-2 pt-1"><Btn variant="outline" onClick={() => setModal(c)}><Pencil className="w-3.5 h-3.5" />Edit</Btn><Btn variant="dangerOutline" onClick={() => remove(c)} aria-label="Delete"><Trash2 className="w-3.5 h-3.5" /></Btn></div>
              </div>
            </Card>
          ))}
          {data?.length === 0 && <Card className="p-10 text-center text-xs text-velvet-muted sm:col-span-2 xl:col-span-3">No collections yet.</Card>}
        </div>
      )}
      {modal && <CollectionModal key={modal.id || modal._id || 'new'} open onClose={() => setModal(null)} item={modal.id || modal._id ? modal : null} onSaved={reload} />}
    </>
  );
}
