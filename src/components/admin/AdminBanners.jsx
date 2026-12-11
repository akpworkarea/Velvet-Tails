// Banners per placement – guide §9.9
import React, { useState } from 'react';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import api, { errMsg } from '@/services/api';
import useFetch from '@/hooks/useFetch';
import usePageTitle from '@/hooks/usePageTitle';
import { toast } from '@/utils/toast';
import { PageHeader, Card, Btn, Field, Toggle, Alert, Spinner, Modal, StatusPill } from './ui/kit';
import { inputCls, toFormData } from './ui/helpers';

const PLACEMENT_LABEL = { announcement: 'Announcement bar', hero: 'Home hero', promo_carousel: 'Promo carousel', menu_promo: 'Mega-menu card', category_tile: 'Category tiles', home_banner: 'Home banner strips' };
// which fields matter per placement
const FIELDS = {
  announcement: ['title', 'cta'], hero: ['eyebrow', 'title', 'titleAccent', 'subtitle', 'body', 'cta', 'image'], promo_carousel: ['eyebrow', 'title', 'subtitle', 'cta', 'image'],
  menu_promo: ['eyebrow', 'title', 'subtitle', 'body', 'cta', 'image'], category_tile: ['title', 'cta', 'image'], home_banner: ['eyebrow', 'title', 'subtitle', 'body', 'cta', 'image'],
};
const toLocal = (iso) => (iso ? new Date(iso).toISOString().slice(0, 16) : '');
const validUrl = (u) => !u || (/^\/(?!\/)/.test(u) || /^https:\/\//.test(u));

function BannerModal({ open, onClose, item, placement, onSaved }) {
  const [f, setF] = useState(() => ({ title: item?.title || '', titleAccent: item?.titleAccent || '', eyebrow: item?.eyebrow || '', subtitle: item?.subtitle || '', body: item?.body || '', ctaLabel: item?.ctaLabel || '', ctaUrl: item?.ctaUrl || '', imageAlt: item?.imageAlt || '', sortOrder: item?.sortOrder ?? 0, isActive: item?.isActive !== false, startsAt: toLocal(item?.startsAt), endsAt: toLocal(item?.endsAt), removeImage: false }));
  const [file, setFile] = useState(null);
  const [state, setState] = useState({ busy: false, error: '' });
  const pl = item?.placement || placement;
  const show = (k) => FIELDS[pl]?.includes(k);
  const set = (k) => (e) => setF((p) => ({ ...p, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    if (!f.title.trim()) return setState({ busy: false, error: 'Title is required' });
    if (!validUrl(f.ctaUrl)) return setState({ busy: false, error: 'Link must start with “/” (a site page) or “https://”.' });
    const body = { placement: pl, title: f.title.trim(), titleAccent: f.titleAccent, eyebrow: f.eyebrow, subtitle: f.subtitle, body: f.body, ctaLabel: f.ctaLabel, ctaUrl: f.ctaUrl, imageAlt: f.imageAlt, sortOrder: Number(f.sortOrder || 0), isActive: f.isActive };
    if (f.startsAt) body.startsAt = new Date(f.startsAt).toISOString(); else if (item?.startsAt) body.startsAt = '';
    if (f.endsAt) body.endsAt = new Date(f.endsAt).toISOString(); else if (item?.endsAt) body.endsAt = '';
    if (item && f.removeImage) body.removeImage = true;
    if (file) body.image = file;
    setState({ busy: true, error: '' });
    try { const fd = toFormData(body); if (item) await api.put(`/admin/banners/${item._id}`, fd); else await api.post('/admin/banners', fd); toast.success('Banner saved'); onSaved(); onClose(); } catch (err) { setState({ busy: false, error: errMsg(err) }); }
  };

  return (
    <Modal open={open} onClose={onClose} title={`${item ? 'Edit' : 'New'} · ${PLACEMENT_LABEL[pl]}`}>
      <form onSubmit={submit} className="space-y-4">
        {show('eyebrow') && <Field label="Eyebrow"><input className={inputCls} maxLength={60} value={f.eyebrow} onChange={set('eyebrow')} /></Field>}
        <Field label="Title *" hint="Use {freeShipping} to show the live free-shipping threshold"><input className={inputCls} maxLength={160} value={f.title} onChange={set('title')} /></Field>
        {show('titleAccent') && <Field label="Highlighted words" hint="Shown in the gold block after the title, e.g. Everything They Need."><input className={inputCls} maxLength={80} value={f.titleAccent} onChange={set('titleAccent')} /></Field>}
        {show('subtitle') && <Field label="Subtitle"><input className={inputCls} maxLength={200} value={f.subtitle} onChange={set('subtitle')} /></Field>}
        {show('body') && <Field label="Body"><textarea className={inputCls} rows={3} maxLength={500} value={f.body} onChange={set('body')} /></Field>}
        {show('cta') && <div className="grid grid-cols-2 gap-4"><Field label="Button label"><input className={inputCls} maxLength={40} value={f.ctaLabel} onChange={set('ctaLabel')} /></Field><Field label="Link" hint="/cats or https://…"><input className={inputCls} value={f.ctaUrl} onChange={set('ctaUrl')} /></Field></div>}
        {show('image') && (<Field label="Image (≤ 8 MB)">{item?.image?.url && !f.removeImage && <img src={item.image.url} alt="" className="w-28 h-16 rounded-lg object-cover mb-2" />}<input type="file" accept="image/*" onChange={(e) => setFile(e.target.files[0] || null)} className="text-xs" />{item?.image?.url && <div className="mt-2"><Toggle checked={f.removeImage} onChange={(v) => setF((p) => ({ ...p, removeImage: v }))} label="Remove current image" /></div>}<input className={`${inputCls} mt-2`} placeholder="Alt text" maxLength={140} value={f.imageAlt} onChange={set('imageAlt')} /></Field>)}
        <div className="grid grid-cols-3 gap-4"><Field label="Sort"><input className={inputCls} type="number" value={f.sortOrder} onChange={set('sortOrder')} /></Field><Field label="Starts"><input className={inputCls} type="datetime-local" value={f.startsAt} onChange={set('startsAt')} /></Field><Field label="Ends"><input className={inputCls} type="datetime-local" value={f.endsAt} onChange={set('endsAt')} /></Field></div>
        <Toggle checked={f.isActive} onChange={(v) => setF((p) => ({ ...p, isActive: v }))} label="Active" />
        {state.error && <Alert>{state.error}</Alert>}
        <Btn type="submit" busy={state.busy}>Save banner</Btn>
      </form>
    </Modal>
  );
}

export default function AdminBanners() {
  usePageTitle('Banners · Admin');
  const [placement, setPlacement] = useState('hero');
  const { data, loading, error, reload } = useFetch(async () => (await api.get('/admin/banners', { params: { placement } })).data, `ban:${placement}`);
  const [modal, setModal] = useState(null);
  const placements = data?.placements || Object.keys(PLACEMENT_LABEL);
  const remove = async (b) => { if (!window.confirm('Delete this banner?')) return; try { await api.delete(`/admin/banners/${b._id}`); toast.success('Deleted'); reload(); } catch (e) { toast.error(errMsg(e)); } };

  return (
    <>
      <PageHeader title="Storefront" accent="banners" actions={<Btn onClick={() => setModal({ new: true })}><Plus className="w-4 h-4" />New banner</Btn>}>Content blocks across the home page, mega menu and announcement bar.</PageHeader>
      <div className="flex flex-wrap gap-2 mb-5" role="tablist">{placements.map((p) => <button key={p} role="tab" aria-selected={p === placement} type="button" onClick={() => setPlacement(p)} className={`px-4 py-2 rounded-full text-xs font-semibold border ${p === placement ? 'bg-velvet-purple text-white border-velvet-purple' : 'bg-white text-velvet-ink border-velvet-line hover:border-velvet-purple'}`}>{PLACEMENT_LABEL[p] || p}</button>)}</div>
      {error && <Alert>{error}</Alert>}
      {loading && !data ? <Spinner /> : (
        <div className="space-y-3">
          {(data?.banners || []).map((b) => (
            <Card key={b._id} className="p-4 flex items-center gap-4">
              <div className="w-24 h-16 rounded-lg bg-velvet-lavender overflow-hidden shrink-0">{b.image?.url && <img src={b.image.url} alt="" className="w-full h-full object-cover" />}</div>
              <div className="flex-1 min-w-0"><p className="font-semibold text-sm truncate">{b.title}</p><p className="text-[11px] text-velvet-muted truncate">{b.subtitle || b.ctaUrl || '—'} · sort {b.sortOrder}</p></div>
              {!b.isActive && <StatusPill tone="warn">Off</StatusPill>}
              <Btn variant="outline" onClick={() => setModal(b)}><Pencil className="w-3.5 h-3.5" /></Btn><Btn variant="dangerOutline" onClick={() => remove(b)} aria-label="Delete"><Trash2 className="w-3.5 h-3.5" /></Btn>
            </Card>
          ))}
          {data?.banners?.length === 0 && <Card className="p-10 text-center text-xs text-velvet-muted">No banners for this placement yet.</Card>}
        </div>
      )}
      {modal && <BannerModal key={modal._id || 'new'} open onClose={() => setModal(null)} item={modal._id ? modal : null} placement={placement} onSaved={reload} />}
    </>
  );
}
