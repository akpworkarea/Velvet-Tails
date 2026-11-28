// Animals (pet types) + categories + subcategories (guide §9.7). Image field name: `image`.
import React, { useState } from 'react';
import { Plus, Pencil, Trash2, ChevronRight } from 'lucide-react';
import api, { errMsg } from '@/services/api';
import useFetch from '@/hooks/useFetch';
import usePageTitle from '@/hooks/usePageTitle';
import { toast } from '@/utils/toast';
import { PageHeader, Card, Btn, Field, Toggle, Alert, Spinner, Modal, StatusPill } from './ui/kit';
import { inputCls, toFormData } from './ui/helpers';

function EntityModal({ open, onClose, kind, item, petTypes, defaults, onSaved }) {
  const isPet = kind === 'pet';
  const [f, setF] = useState(() => ({ name: item?.name || '', slug: item?.slug || '', description: item?.description || '', sortOrder: item?.sortOrder ?? 0, isActive: item?.isActive !== false, group: item?.group || '', petType: item?.petType?._id || defaults?.petType || '', parent: item?.parent || defaults?.parent || '', removeImage: false }));
  const [file, setFile] = useState(null);
  const [state, setState] = useState({ busy: false, error: '' });
  const set = (k) => (e) => setF((p) => ({ ...p, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    if (f.name.trim().length < 2) return setState({ busy: false, error: 'Name must be at least 2 characters' });
    const body = { name: f.name.trim(), description: f.description, sortOrder: Number(f.sortOrder || 0), isActive: f.isActive };
    if (f.slug) body.slug = f.slug.trim();
    if (!isPet) { body.group = f.group; if (!item) { body.petType = f.petType; if (f.parent) body.parent = f.parent; } }
    if (item && f.removeImage) body.removeImage = true;
    if (file) body.image = file;
    const base = isPet ? '/admin/catalog/pet-types' : '/admin/catalog/categories';
    setState({ busy: true, error: '' });
    try { const fd = toFormData(body); if (item) await api.put(`${base}/${item._id}`, fd); else await api.post(base, fd); toast.success('Saved'); onSaved(); onClose(); } catch (err) { setState({ busy: false, error: errMsg(err) }); }
  };
  return (
    <Modal open={open} onClose={onClose} title={`${item ? 'Edit' : 'New'} ${isPet ? 'animal' : f.parent || item?.parent ? 'subcategory' : 'category'}`}>
      <form onSubmit={submit} className="space-y-4">
        <Field label="Name *"><input className={inputCls} value={f.name} onChange={set('name')} /></Field>
        <Field label="Slug" hint="Auto-generated and kept stable on rename. Change only if needed."><input className={inputCls} value={f.slug} onChange={set('slug')} /></Field>
        <Field label="Description"><textarea className={inputCls} rows={2} value={f.description} onChange={set('description')} /></Field>
        {!isPet && !item && <Field label="Animal *"><select className={inputCls} value={f.petType} onChange={set('petType')} required><option value="">Choose…</option>{petTypes.map((p) => <option key={p._id} value={p._id}>{p.name}</option>)}</select></Field>}
        {!isPet && <Field label="Group key" hint="Lower-case key linking e.g. Dog Toys + Cat Toys (“toys”)"><input className={inputCls} value={f.group} onChange={set('group')} /></Field>}
        <div className="grid grid-cols-2 gap-4"><Field label="Sort order"><input className={inputCls} type="number" value={f.sortOrder} onChange={set('sortOrder')} /></Field><div className="flex items-end pb-2.5"><Toggle checked={f.isActive} onChange={(v) => setF((p) => ({ ...p, isActive: v }))} label="Active" /></div></div>
        <Field label="Image">{item?.image?.url && !f.removeImage && <img src={item.image.url} alt="" className="w-20 h-20 rounded-xl object-cover mb-2" />}<input type="file" accept="image/*" onChange={(e) => setFile(e.target.files[0] || null)} className="text-xs" />{item?.image?.url && <div className="mt-2"><Toggle checked={f.removeImage} onChange={(v) => setF((p) => ({ ...p, removeImage: v }))} label="Remove current image" /></div>}</Field>
        {state.error && <Alert>{state.error}</Alert>}
        <Btn type="submit" busy={state.busy}>Save</Btn>
      </form>
    </Modal>
  );
}

export default function AdminCatalog() {
  usePageTitle('Catalog · Admin');
  const pets = useFetch(async () => (await api.get('/admin/catalog/pet-types')).data.petTypes, 'pets');
  const [sel, setSel] = useState(null);
  const cats = useFetch(async () => (await api.get('/admin/catalog/categories', { params: { petType: sel } })).data.categories, `cats:${sel}`, { enabled: !!sel });
  const [modal, setModal] = useState(null); // {kind,item,defaults}
  const [error, setError] = useState('');

  const selected = pets.data?.find((p) => p._id === sel) || null;
  const roots = (cats.data || []).filter((c) => !c.parent);
  const kids = (id) => (cats.data || []).filter((c) => c.parent === id);

  const del = async (kind, item) => {
    if (!window.confirm(`Delete “${item.name}”? This cannot be undone.`)) return;
    try { await api.delete(`/admin/catalog/${kind === 'pet' ? 'pet-types' : 'categories'}/${item._id}`); toast.success('Deleted'); kind === 'pet' ? (setSel(null), pets.reload()) : cats.reload(); } catch (e) { setError(errMsg(e)); }
  };
  const refresh = () => { pets.reload(); if (sel) cats.reload(); };

  return (
    <>
      <PageHeader title="Animals &" accent="categories" actions={<Btn onClick={() => setModal({ kind: 'pet' })}><Plus className="w-4 h-4" />New animal</Btn>}>Two levels: category → subcategory. Inactive items are listed here but hidden from the store.</PageHeader>
      {error && <div className="mb-4"><Alert onClose={() => setError('')}>{error}</Alert></div>}
      {pets.loading && !pets.data ? <Spinner /> : (
        <div className="grid lg:grid-cols-[300px_minmax(0,1fr)] gap-6 items-start">
          <Card className="p-2"><ul>
            {(pets.data || []).map((p) => (
              <li key={p._id}><button type="button" onClick={() => setSel(p._id)} aria-pressed={sel === p._id} className={`w-full text-left flex items-center gap-3 px-3 py-3 rounded-xl ${sel === p._id ? 'bg-velvet-lavender' : 'hover:bg-velvet-lavender/50'}`}>
                <span className="flex-1 min-w-0"><span className="block font-semibold text-sm">{p.name}</span><span className="block text-[11px] text-velvet-muted">{p.categoryCount} categories · {p.productCount} products</span></span>
                {!p.isActive && <StatusPill tone="warn">Off</StatusPill>}<ChevronRight className="w-4 h-4 text-velvet-muted" /></button></li>
            ))}
          </ul></Card>

          {selected ? (
            <Card className="p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3"><h2 className="font-display font-bold text-xl">{selected.name}</h2><div className="flex gap-2"><Btn variant="outline" onClick={() => setModal({ kind: 'pet', item: selected })}><Pencil className="w-3.5 h-3.5" />Edit</Btn><Btn variant="dangerOutline" onClick={() => del('pet', selected)}><Trash2 className="w-3.5 h-3.5" /></Btn><Btn onClick={() => setModal({ kind: 'cat', defaults: { petType: selected._id } })}><Plus className="w-4 h-4" />Category</Btn></div></div>
              {cats.loading && !cats.data ? <Spinner /> : roots.length === 0 ? <p className="text-xs text-velvet-muted">No categories yet.</p> : (
                <ul className="divide-y divide-velvet-line">
                  {roots.map((c) => (
                    <li key={c._id} className="py-3">
                      <div className="flex items-center gap-3"><div className="flex-1 min-w-0"><p className="font-semibold text-sm">{c.name} {!c.isActive && <StatusPill tone="warn">Off</StatusPill>}</p><p className="text-[11px] text-velvet-muted">/{selected.slug}/{c.slug} · {c.productCount} products{c.group ? ` · group “${c.group}”` : ''}</p></div>
                        <Btn variant="ghost" onClick={() => setModal({ kind: 'cat', defaults: { petType: selected._id, parent: c._id } })}><Plus className="w-3.5 h-3.5" />Sub</Btn><Btn variant="ghost" onClick={() => setModal({ kind: 'cat', item: c })} aria-label="Edit"><Pencil className="w-3.5 h-3.5" /></Btn><Btn variant="ghost" onClick={() => del('cat', c)} aria-label="Delete" className="!text-red-600"><Trash2 className="w-3.5 h-3.5" /></Btn></div>
                      {kids(c._id).length > 0 && <ul className="ml-6 mt-2 space-y-1 border-l border-velvet-line pl-4">{kids(c._id).map((s) => <li key={s._id} className="flex items-center gap-3 text-xs"><span className="flex-1">{s.name} <span className="text-velvet-muted">· {s.productCount}</span> {!s.isActive && <StatusPill tone="warn">Off</StatusPill>}</span><Btn variant="ghost" onClick={() => setModal({ kind: 'cat', item: s })} aria-label="Edit"><Pencil className="w-3 h-3" /></Btn><Btn variant="ghost" onClick={() => del('cat', s)} aria-label="Delete" className="!text-red-600"><Trash2 className="w-3 h-3" /></Btn></li>)}</ul>}
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          ) : <Card className="p-10 text-center text-xs text-velvet-muted">Select an animal to manage its categories.</Card>}
        </div>
      )}
      {modal && <EntityModal key={`${modal.kind}-${modal.item?._id || 'new'}-${modal.defaults?.parent || ''}`} open onClose={() => setModal(null)} kind={modal.kind} item={modal.item} defaults={modal.defaults} petTypes={pets.data || []} onSaved={refresh} />}
    </>
  );
}
