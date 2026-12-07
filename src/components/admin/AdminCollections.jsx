// Collections (rule-based or manual) – guide §9.8
import React, { useState } from 'react';
import { Plus, Pencil, Trash2, ArrowUp, X, Layers } from 'lucide-react';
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
import FileField from './ui/FileField';
import { inputCls, toFormData } from './ui/helpers';
import { cn } from '@/utils/cn';

const RULE_KEYS = [
  'pet',
  'category',
  'subcategory',
  'group',
  'badge',
  'tag',
  'lifeStage',
  'material',
  'size',
  'color',
  'minPrice',
  'maxPrice',
  'featured',
  'availability',
];
const toLocal = (iso) => (iso ? new Date(iso).toISOString().slice(0, 16) : '');

function CollectionModal({ open, onClose, item, onSaved }) {
  const [f, setF] = useState(() => ({
    name: item?.name || '',
    slug: item?.slug || '',
    description: item?.description || '',
    eyebrow: item?.eyebrow || '',
    badgeLabel: item?.badgeLabel || '',
    type: item?.type || 'rule',
    rulesText: item?.rules ? JSON.stringify(item.rules, null, 2) : '{\n  "badge": "sale"\n}',
    productIds: (item?.productIds || []).map(String),
    sortOrder: item?.sortOrder ?? 0,
    showInMenu: !!item?.showInMenu,
    showOnHome: !!item?.showOnHome,
    isActive: item?.isActive !== false,
    startsAt: toLocal(item?.startsAt),
    endsAt: toLocal(item?.endsAt),
    removeImage: false,
  }));
  const [file, setFile] = useState(null);
  const [state, setState] = useState({ busy: false, error: '' });
  const [pick, setPick] = useState('');
  const set = (k) => (e) => setF((p) => ({ ...p, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    const body = {
      name: f.name.trim(),
      description: f.description,
      eyebrow: f.eyebrow,
      badgeLabel: f.badgeLabel,
      type: f.type,
      sortOrder: Number(f.sortOrder || 0),
      showInMenu: f.showInMenu,
      showOnHome: f.showOnHome,
      isActive: f.isActive,
    };
    if (f.slug) body.slug = f.slug.trim();
    if (f.startsAt) body.startsAt = new Date(f.startsAt).toISOString();
    else if (item?.startsAt) body.startsAt = '';
    if (f.endsAt) body.endsAt = new Date(f.endsAt).toISOString();
    else if (item?.endsAt) body.endsAt = '';

    if (f.type === 'rule') {
      try {
        const rules = JSON.parse(f.rulesText || '{}');
        const bad = Object.keys(rules).filter((k) => !RULE_KEYS.includes(k));
        if (bad.length) {
          return setState({
            busy: false,
            error: `Unknown rule “${bad[0]}”. Allowed: ${RULE_KEYS.join(', ')}`,
          });
        }
        body.rules = rules;
      } catch {
        return setState({ busy: false, error: 'Rules must be valid JSON.' });
      }
    } else {
      body.productIds = f.productIds;
    }

    if (item && f.removeImage) body.removeImage = true;
    if (file) body.image = file;
    setState({ busy: true, error: '' });
    try {
      const fd = toFormData(body);
      if (item) await api.put(`/admin/collections/${item.id || item._id}`, fd);
      else await api.post('/admin/collections', fd);
      toast.success('Collection saved');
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
      title={item ? 'Edit collection' : 'New collection'}
      wide
      footer={
        <>
          <Btn variant="outline" onClick={onClose}>
            Cancel
          </Btn>
          <Btn type="submit" form="collection-form" busy={state.busy}>
            Save collection
          </Btn>
        </>
      }
    >
      <form id="collection-form" onSubmit={submit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field label="Name" required>
            <input
              className={inputCls}
              value={f.name}
              onChange={set('name')}
              maxLength={80}
              required
            />
          </Field>
          <Field label="Slug">
            <input className={inputCls} value={f.slug} onChange={set('slug')} />
          </Field>
          <Field label="Eyebrow">
            <input
              className={inputCls}
              value={f.eyebrow}
              onChange={set('eyebrow')}
              maxLength={60}
              placeholder="COLLECTION 01"
            />
          </Field>
          <Field label="Badge label">
            <input
              className={inputCls}
              value={f.badgeLabel}
              onChange={set('badgeLabel')}
              maxLength={30}
              placeholder="Up to 30%"
            />
          </Field>
        </div>

        <Field label="Description">
          <textarea
            className={inputCls}
            rows={2}
            maxLength={500}
            value={f.description}
            onChange={set('description')}
          />
        </Field>

        <Field label="Type">
          <select className={inputCls} value={f.type} onChange={set('type')}>
            <option value="rule">Rule-based (auto-updating)</option>
            <option value="manual">Manual (hand-picked)</option>
          </select>
        </Field>

        {f.type === 'rule' ? (
          <Field
            label="Rules (JSON)"
            hint={`Allowed keys: ${RULE_KEYS.join(', ')}. minPrice / maxPrice are in PAISE.`}
          >
            <textarea
              className={cn(inputCls, 'font-mono text-xs')}
              rows={5}
              value={f.rulesText}
              onChange={set('rulesText')}
            />
          </Field>
        ) : (
          <div className="space-y-2.5">
            <span className="block text-[12.5px] font-extrabold text-velvet-plum">
              Products (in display order)
            </span>
            <div className="flex gap-2">
              <input
                className={inputCls}
                value={pick}
                onChange={(e) => setPick(e.target.value)}
                placeholder="Product ID"
                aria-label="Product ID to add"
              />
              <Btn
                variant="outline"
                onClick={() => {
                  if (pick.trim()) {
                    setF((p) => ({ ...p, productIds: [...p.productIds, pick.trim()] }));
                    setPick('');
                  }
                }}
              >
                Add
              </Btn>
            </div>
            <p className="text-xs text-velvet-muted">Add product IDs</p>
            {f.productIds.length > 0 && (
              <ul className="space-y-1.5">
                {f.productIds.map((id, i) => (
                  <li
                    key={`${id}-${i}`}
                    className="flex items-center gap-2 text-xs px-3 py-1.5 rounded-console border border-velvet-line bg-velvet-lavender/30"
                  >
                    <span className="w-5 text-velvet-muted font-bold tabular-nums">{i + 1}.</span>
                    <code className="flex-1 truncate font-mono text-velvet-ink">{id}</code>
                    <Btn
                      variant="ghost"
                      size="sm"
                      aria-label="Move up"
                      disabled={i === 0}
                      onClick={() =>
                        setF((p) => {
                          const a = [...p.productIds];
                          [a[i - 1], a[i]] = [a[i], a[i - 1]];
                          return { ...p, productIds: a };
                        })
                      }
                      className="!px-2"
                    >
                      <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
                    </Btn>
                    <Btn
                      variant="dangerOutline"
                      size="sm"
                      aria-label="Remove"
                      onClick={() =>
                        setF((p) => ({
                          ...p,
                          productIds: p.productIds.filter((_, j) => j !== i),
                        }))
                      }
                      className="!px-2"
                    >
                      <X className="w-3.5 h-3.5" aria-hidden="true" />
                    </Btn>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Field label="Sort order">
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

        <div className="flex flex-wrap gap-x-6 gap-y-2 pt-1">
          <Toggle
            checked={f.showInMenu}
            onChange={(v) => setF((p) => ({ ...p, showInMenu: v }))}
            label="Show in mega menu"
          />
          <Toggle
            checked={f.showOnHome}
            onChange={(v) => setF((p) => ({ ...p, showOnHome: v }))}
            label="Show on home page"
          />
          <Toggle
            checked={f.isActive}
            onChange={(v) => setF((p) => ({ ...p, isActive: v }))}
            label="Active"
          />
        </div>

        <FileField
          label="Image (≤ 8 MB)"
          file={file}
          currentUrl={item?.image?.url}
          removed={f.removeImage}
          onToggleRemove={(v) => setF((p) => ({ ...p, removeImage: v }))}
          onFileChange={setFile}
          hint="JPG, PNG or WebP, ≤ 8 MB"
        />

        {state.error && <Alert>{state.error}</Alert>}
      </form>
    </Modal>
  );
}

export default function AdminCollections() {
  usePageTitle('Collections · Admin');
  const { data, loading, error, reload } = useFetch(
    async () => (await api.get('/admin/collections')).data.collections,
    'adm-col'
  );
  const [modal, setModal] = useState(null);
  const [confirmTarget, setConfirmTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const confirmDelete = async () => {
    if (!confirmTarget) return;
    setDeleting(true);
    try {
      await api.delete(`/admin/collections/${confirmTarget.id || confirmTarget._id}`);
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
        title="Collections"
        actions={
          <Btn onClick={() => setModal({})}>
            <Plus className="w-4 h-4" aria-hidden="true" />
            New collection
          </Btn>
        }
      >
        Curated edits shown in the menu, on the home page and at /collections/:slug.
      </PageHeader>

      {error && <Alert className="mb-4">{error}</Alert>}

      {loading && !data ? (
        <Spinner />
      ) : data?.length === 0 ? (
        <EmptyState
          icon={Layers}
          title="No collections yet."
          action={
            <Btn onClick={() => setModal({})}>
              <Plus className="w-4 h-4" aria-hidden="true" />
              New collection
            </Btn>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {(data || []).map((c) => (
            <Card key={c.id || c._id} className="overflow-hidden flex flex-col">
              <div className="h-[140px] bg-velvet-lavender border-b border-velvet-line overflow-hidden flex items-center justify-center">
                {c.image?.url ? (
                  <img src={c.image.url} alt="" className="w-full h-full object-cover" />
                ) : (
                  <Layers className="w-8 h-8 text-velvet-purple/40" aria-hidden="true" />
                )}
              </div>

              <div className="p-4 flex-1 flex flex-col gap-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-display font-semibold text-[17px] leading-snug text-velvet-plum truncate">
                      {c.name}
                    </p>
                    <p className="text-xs text-velvet-muted truncate mt-0.5">
                      /collections/{c.slug}
                      {typeof c.productCount === 'number' && ` · ${c.productCount} products`}
                    </p>
                  </div>
                  {!c.isActive && <StatusPill tone="warn">Off</StatusPill>}
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {c.badgeLabel && <StatusPill tone="warn">{c.badgeLabel}</StatusPill>}
                  <StatusPill>{c.type}</StatusPill>
                  {c.showInMenu && <StatusPill tone="good">Menu</StatusPill>}
                  {c.showOnHome && <StatusPill tone="good">Home</StatusPill>}
                </div>

                <div className="flex items-center gap-2 mt-auto pt-2.5 border-t border-velvet-line">
                  <Btn
                    variant="outline"
                    size="sm"
                    onClick={() => setModal(c)}
                    className="flex-1"
                  >
                    <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                    Edit
                  </Btn>
                  <Btn
                    variant="dangerOutline"
                    size="sm"
                    onClick={() => setConfirmTarget(c)}
                    aria-label="Delete"
                    className="!w-11 !h-11 md:!w-10 md:!h-10 !min-w-[44px] md:!min-w-[40px] !px-0 shrink-0"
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
        <CollectionModal
          key={modal.id || modal._id || 'new'}
          open
          onClose={() => setModal(null)}
          item={modal.id || modal._id ? modal : null}
          onSaved={reload}
        />
      )}

      <ConfirmDialog
        open={!!confirmTarget}
        onClose={() => setConfirmTarget(null)}
        title={`Delete ${confirmTarget?.name || ''}`}
        message={`Delete “${confirmTarget?.name || ''}”? This cannot be undone.`}
        confirmLabel="Delete"
        tone="danger"
        busy={deleting}
        onConfirm={confirmDelete}
      />
    </>
  );
}
