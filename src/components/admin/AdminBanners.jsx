// Banners per placement – guide §9.9
import React, { useState } from 'react';
import { Plus, Pencil, Trash2, Image as ImageIcon } from 'lucide-react';
import api, { errMsg } from '@/services/api';
import useFetch from '@/hooks/useFetch';
import usePageTitle from '@/hooks/usePageTitle';
import { toast } from '@/utils/toast';
import {
  PageHeader,
  Card,
  Btn,
  Field,
  Toggle,
  Alert,
  Spinner,
  Modal,
  ConfirmDialog,
  StatusPill,
  EmptyState,
} from './ui/kit';
import Tabs from './ui/Tabs';
import FileField from './ui/FileField';
import { inputCls, toFormData } from './ui/helpers';

const PLACEMENT_LABEL = {
  announcement: 'Announcement bar',
  hero: 'Home hero',
  promo_carousel: 'Promo carousel',
  menu_promo: 'Mega-menu card',
  category_tile: 'Category tiles',
  home_banner: 'Home banner strips',
};

const FIELDS = {
  announcement: ['title', 'cta'],
  hero: ['eyebrow', 'title', 'subtitle', 'body', 'cta', 'image'],
  promo_carousel: ['eyebrow', 'title', 'subtitle', 'cta', 'image'],
  menu_promo: ['eyebrow', 'title', 'subtitle', 'body', 'cta', 'image'],
  category_tile: ['title', 'cta', 'image'],
  home_banner: ['eyebrow', 'title', 'subtitle', 'body', 'cta', 'image'],
};

const toLocal = (iso) => (iso ? new Date(iso).toISOString().slice(0, 16) : '');
const validUrl = (u) => !u || (/^\/(?!\/)/.test(u) || /^https:\/\//.test(u));

function BannerModal({ open, onClose, item, placement, onSaved }) {
  const [f, setF] = useState(() => ({
    title: item?.title || '',
    eyebrow: item?.eyebrow || '',
    subtitle: item?.subtitle || '',
    body: item?.body || '',
    ctaLabel: item?.ctaLabel || '',
    ctaUrl: item?.ctaUrl || '',
    imageAlt: item?.imageAlt || '',
    sortOrder: item?.sortOrder ?? 0,
    isActive: item?.isActive !== false,
    startsAt: toLocal(item?.startsAt),
    endsAt: toLocal(item?.endsAt),
    removeImage: false,
  }));
  const [file, setFile] = useState(null);
  const [state, setState] = useState({ busy: false, error: '' });
  const pl = item?.placement || placement;
  const show = (k) => FIELDS[pl]?.includes(k);
  const set = (k) => (e) => setF((p) => ({ ...p, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    if (!f.title.trim()) return setState({ busy: false, error: 'Title is required' });
    if (!validUrl(f.ctaUrl)) {
      return setState({
        busy: false,
        error: 'Link must start with “/” (a site page) or “https://”.',
      });
    }
    const body = {
      placement: pl,
      title: f.title.trim(),
      eyebrow: f.eyebrow,
      subtitle: f.subtitle,
      body: f.body,
      ctaLabel: f.ctaLabel,
      ctaUrl: f.ctaUrl,
      imageAlt: f.imageAlt,
      sortOrder: Number(f.sortOrder || 0),
      isActive: f.isActive,
    };
    if (f.startsAt) body.startsAt = new Date(f.startsAt).toISOString();
    else if (item?.startsAt) body.startsAt = '';
    if (f.endsAt) body.endsAt = new Date(f.endsAt).toISOString();
    else if (item?.endsAt) body.endsAt = '';
    if (item && f.removeImage) body.removeImage = true;
    if (file) body.image = file;
    setState({ busy: true, error: '' });
    try {
      const fd = toFormData(body);
      if (item) await api.put(`/admin/banners/${item._id}`, fd);
      else await api.post('/admin/banners', fd);
      toast.success('Banner saved');
      onSaved();
      onClose();
    } catch (err) {
      setState({ busy: false, error: errMsg(err) });
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={`${item ? 'Edit' : 'New'} · ${PLACEMENT_LABEL[pl] || pl}`}
      footer={
        <>
          <Btn variant="outline" onClick={onClose}>
            Cancel
          </Btn>
          <Btn type="submit" form="banner-form" busy={state.busy}>
            Save banner
          </Btn>
        </>
      }
    >
      <form id="banner-form" onSubmit={submit} className="space-y-4">
        {show('eyebrow') && (
          <Field label="Eyebrow">
            <input
              className={inputCls}
              maxLength={60}
              value={f.eyebrow}
              onChange={set('eyebrow')}
            />
          </Field>
        )}

        <Field
          label="Title"
          required
          hint="Use {freeShipping} to show the live free-shipping threshold"
        >
          <input className={inputCls} maxLength={160} value={f.title} onChange={set('title')} />
        </Field>

        {show('subtitle') && (
          <Field label="Subtitle">
            <input
              className={inputCls}
              maxLength={200}
              value={f.subtitle}
              onChange={set('subtitle')}
            />
          </Field>
        )}

        {show('body') && (
          <Field label="Body">
            <textarea
              className={inputCls}
              rows={3}
              maxLength={500}
              value={f.body}
              onChange={set('body')}
            />
          </Field>
        )}

        {show('cta') && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="Button label">
              <input
                className={inputCls}
                maxLength={40}
                value={f.ctaLabel}
                onChange={set('ctaLabel')}
              />
            </Field>
            <Field label="Link" hint="/cats or https://…">
              <input className={inputCls} value={f.ctaUrl} onChange={set('ctaUrl')} />
            </Field>
          </div>
        )}

        {show('image') && (
          <div className="space-y-3">
            <FileField
              label="Image (≤ 8 MB)"
              file={file}
              currentUrl={item?.image?.url}
              removed={f.removeImage}
              onToggleRemove={(v) => setF((p) => ({ ...p, removeImage: v }))}
              onFileChange={setFile}
              hint="JPG, PNG or WebP, ≤ 8 MB"
            />
            <Field label="Alt text">
              <input
                className={inputCls}
                placeholder="Alt text"
                maxLength={140}
                value={f.imageAlt}
                onChange={set('imageAlt')}
              />
            </Field>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Field label="Sort">
            <input className={inputCls} type="number" value={f.sortOrder} onChange={set('sortOrder')} />
          </Field>
          <Field label="Starts">
            <input
              className={inputCls}
              type="datetime-local"
              value={f.startsAt}
              onChange={set('startsAt')}
            />
          </Field>
          <Field label="Ends">
            <input
              className={inputCls}
              type="datetime-local"
              value={f.endsAt}
              onChange={set('endsAt')}
            />
          </Field>
        </div>

        <Toggle
          checked={f.isActive}
          onChange={(v) => setF((p) => ({ ...p, isActive: v }))}
          label="Active"
        />

        {state.error && <Alert>{state.error}</Alert>}
      </form>
    </Modal>
  );
}

export default function AdminBanners() {
  usePageTitle('Banners · Admin');
  const [placement, setPlacement] = useState('hero');
  const { data, loading, error, reload } = useFetch(
    async () => (await api.get('/admin/banners', { params: { placement } })).data,
    `ban:${placement}`
  );
  const [modal, setModal] = useState(null);
  const [confirmTarget, setConfirmTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const placements = data?.placements || Object.keys(PLACEMENT_LABEL);
  const tabItems = placements.map((p) => ({
    value: p,
    label: PLACEMENT_LABEL[p] || p,
  }));

  const confirmDelete = async () => {
    if (!confirmTarget) return;
    setDeleting(true);
    try {
      await api.delete(`/admin/banners/${confirmTarget._id}`);
      toast.success('Deleted');
      setConfirmTarget(null);
      reload();
    } catch (e) {
      toast.error(errMsg(e));
      setConfirmTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <>
      <PageHeader
        title="Storefront"
        accent="banners"
        actions={
          <Btn onClick={() => setModal({ new: true })}>
            <Plus className="w-4 h-4" aria-hidden="true" />
            New banner
          </Btn>
        }
      >
        Content blocks across the home page, mega menu and announcement bar.
      </PageHeader>

      <Tabs
        variant="pills"
        items={tabItems}
        value={placement}
        onChange={setPlacement}
      />

      {error && <Alert className="mb-4">{error}</Alert>}

      {loading && !data ? (
        <Spinner />
      ) : data?.banners?.length === 0 ? (
        <EmptyState
          icon={ImageIcon}
          title="No banners for this placement yet."
          action={
            <Btn onClick={() => setModal({ new: true })}>
              <Plus className="w-4 h-4" aria-hidden="true" />
              New banner
            </Btn>
          }
        />
      ) : (
        <div className="space-y-3">
          {(data?.banners || []).map((b) => (
            <Card key={b._id} className="!p-4">
              <div className="flex flex-wrap md:flex-nowrap items-center gap-3 md:gap-4">
                <div className="w-24 h-14 rounded-console border border-velvet-line bg-velvet-lavender overflow-hidden shrink-0 flex items-center justify-center">
                  {b.image?.url ? (
                    <img src={b.image.url} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <ImageIcon className="w-5 h-5 text-velvet-purple/40" aria-hidden="true" />
                  )}
                </div>

                <div className="md:order-3 shrink-0 ml-auto md:ml-0">
                  <StatusPill tone={b.isActive ? 'good' : 'bad'}>
                    {b.isActive ? 'Active' : 'Inactive'}
                  </StatusPill>
                </div>

                <div className="w-full md:w-auto md:flex-1 md:order-2 min-w-0">
                  <p className="font-bold text-sm text-velvet-plum truncate">{b.title}</p>
                  <p className="text-xs text-velvet-muted truncate mt-0.5">
                    {b.subtitle || b.ctaUrl || '—'} · sort {b.sortOrder}
                  </p>
                </div>

                <div className="flex items-center gap-2 ml-auto md:order-4 shrink-0">
                  <Btn
                    variant="outline"
                    onClick={() => setModal(b)}
                    aria-label="Edit banner"
                    className="!w-11 !h-11 md:!w-10 md:!h-10 !min-w-[44px] md:!min-w-[40px] !min-h-[44px] md:!min-h-[40px] !px-0"
                  >
                    <Pencil className="w-4 h-4" aria-hidden="true" />
                  </Btn>
                  <Btn
                    variant="dangerOutline"
                    onClick={() => setConfirmTarget(b)}
                    aria-label="Delete"
                    className="!w-11 !h-11 md:!w-10 md:!h-10 !min-w-[44px] md:!min-w-[40px] !min-h-[44px] md:!min-h-[40px] !px-0"
                  >
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                  </Btn>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {modal && (
        <BannerModal
          key={modal._id || 'new'}
          open
          onClose={() => setModal(null)}
          item={modal._id ? modal : null}
          placement={placement}
          onSaved={reload}
        />
      )}

      <ConfirmDialog
        open={!!confirmTarget}
        onClose={() => setConfirmTarget(null)}
        title="Delete banner"
        message="Delete this banner? This cannot be undone."
        confirmLabel="Delete"
        tone="danger"
        busy={deleting}
        onConfirm={confirmDelete}
      />
    </>
  );
}
