// Animals (pet types) + categories + subcategories (guide §9.7). Image field name: `image`.
import React, { useState } from 'react';
import { Plus, Pencil, Trash2, FolderTree } from 'lucide-react';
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
  EmptyState,
} from './ui/kit';
import FileField from './ui/FileField';
import { inputCls, toFormData } from './ui/helpers';
import AnimalList from './catalogue/AnimalList';
import CategoryRow from './catalogue/CategoryRow';

function EntityModal({ open, onClose, kind, item, petTypes, defaults, onSaved }) {
  const isPet = kind === 'pet';
  const [f, setF] = useState(() => ({
    name: item?.name || '',
    slug: item?.slug || '',
    description: item?.description || '',
    sortOrder: item?.sortOrder ?? 0,
    isActive: item?.isActive !== false,
    group: item?.group || '',
    petType: item?.petType?._id || defaults?.petType || '',
    parent: item?.parent || defaults?.parent || '',
    removeImage: false,
  }));
  const [file, setFile] = useState(null);
  const [state, setState] = useState({ busy: false, error: '' });
  const set = (k) => (e) => setF((p) => ({ ...p, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    if (f.name.trim().length < 2) {
      return setState({ busy: false, error: 'Name must be at least 2 characters' });
    }
    const body = {
      name: f.name.trim(),
      description: f.description,
      sortOrder: Number(f.sortOrder || 0),
      isActive: f.isActive,
    };
    if (f.slug) body.slug = f.slug.trim();
    if (!isPet) {
      body.group = f.group;
      if (!item) {
        body.petType = f.petType;
        if (f.parent) body.parent = f.parent;
      }
    }
    if (item && f.removeImage) body.removeImage = true;
    if (file) body.image = file;
    const base = isPet ? '/admin/catalog/pet-types' : '/admin/catalog/categories';
    setState({ busy: true, error: '' });
    try {
      const fd = toFormData(body);
      if (item) await api.put(`${base}/${item._id}`, fd);
      else await api.post(base, fd);
      toast.success('Saved');
      onSaved();
      onClose();
    } catch (err) {
      setState({ busy: false, error: errMsg(err) });
    }
  };

  const title = `${item ? 'Edit' : 'New'} ${
    isPet ? 'animal' : f.parent || item?.parent ? 'subcategory' : 'category'
  }`;

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      footer={
        <>
          <Btn variant="outline" onClick={onClose}>
            Cancel
          </Btn>
          <Btn type="submit" form="catalog-entity-form" busy={state.busy}>
            Save
          </Btn>
        </>
      }
    >
      <form id="catalog-entity-form" onSubmit={submit} className="space-y-4">
        <Field label="Name" required>
          <input className={inputCls} value={f.name} onChange={set('name')} />
        </Field>
        <Field
          label="Slug"
          hint="Auto-generated and kept stable on rename. Change only if needed."
        >
          <input className={inputCls} value={f.slug} onChange={set('slug')} />
        </Field>
        <Field label="Description">
          <textarea className={inputCls} rows={2} value={f.description} onChange={set('description')} />
        </Field>
        {!isPet && !item && (
          <Field label="Animal" required>
            <select className={inputCls} value={f.petType} onChange={set('petType')} required>
              <option value="">Choose…</option>
              {petTypes.map((p) => (
                <option key={p._id} value={p._id}>
                  {p.name}
                </option>
              ))}
            </select>
          </Field>
        )}
        {!isPet && (
          <Field
            label="Group key"
            hint="Lower-case key linking e.g. Dog Toys + Cat Toys (“toys”)"
          >
            <input className={inputCls} value={f.group} onChange={set('group')} />
          </Field>
        )}
        <div className="grid grid-cols-2 gap-4">
          <Field label="Sort order">
            <input className={inputCls} type="number" value={f.sortOrder} onChange={set('sortOrder')} />
          </Field>
          <div className="flex items-end pb-2">
            <Toggle
              checked={f.isActive}
              onChange={(v) => setF((p) => ({ ...p, isActive: v }))}
              label="Active"
            />
          </div>
        </div>
        <FileField
          label="Image"
          file={file}
          currentUrl={item?.image?.url}
          removed={f.removeImage}
          onToggleRemove={(v) => setF((p) => ({ ...p, removeImage: v }))}
          onFileChange={setFile}
          hint="JPG, PNG or WebP"
        />
        {state.error && <Alert>{state.error}</Alert>}
      </form>
    </Modal>
  );
}

export default function AdminCatalog() {
  usePageTitle('Catalog · Admin');
  const pets = useFetch(
    async () => (await api.get('/admin/catalog/pet-types')).data.petTypes,
    'pets'
  );
  const [sel, setSel] = useState(null);
  const cats = useFetch(
    async () =>
      (await api.get('/admin/catalog/categories', { params: { petType: sel } })).data.categories,
    `cats:${sel}`,
    { enabled: !!sel }
  );
  const [modal, setModal] = useState(null);
  const [confirmTarget, setConfirmTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState('');

  const selected = pets.data?.find((p) => p._id === sel) || null;
  const roots = (cats.data || []).filter((c) => !c.parent);
  const kids = (id) => (cats.data || []).filter((c) => c.parent === id);

  const confirmDelete = async () => {
    if (!confirmTarget) return;
    const { kind, item } = confirmTarget;
    setDeleting(true);
    try {
      await api.delete(
        `/admin/catalog/${kind === 'pet' ? 'pet-types' : 'categories'}/${item._id}`
      );
      toast.success('Deleted');
      if (kind === 'pet') {
        setSel(null);
        pets.reload();
      } else {
        cats.reload();
      }
      setConfirmTarget(null);
    } catch (e) {
      setError(errMsg(e));
      setConfirmTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  const refresh = () => {
    pets.reload();
    if (sel) cats.reload();
  };

  return (
    <>
      <PageHeader
        title="Animals &"
        accent="categories"
        actions={
          <Btn onClick={() => setModal({ kind: 'pet' })}>
            <Plus className="w-4 h-4" aria-hidden="true" />
            New animal
          </Btn>
        }
      >
        Two levels: category → subcategory. Inactive items are listed here but hidden from the store.
      </PageHeader>

      {error && (
        <div className="mb-4">
          <Alert onClose={() => setError('')}>{error}</Alert>
        </div>
      )}

      {pets.loading && !pets.data ? (
        <Spinner />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-[260px_minmax(0,1fr)] gap-5 items-start">
          <AnimalList animals={pets.data || []} selectedId={sel} onSelect={setSel} />

          {selected ? (
            <Card className="!p-5 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3.5 border-b border-velvet-line">
                <h2 className="font-display font-semibold text-xl text-velvet-plum">
                  {selected.name}
                </h2>
                <div className="flex flex-wrap items-center gap-2">
                  <Btn
                    variant="outline"
                    size="sm"
                    onClick={() => setModal({ kind: 'pet', item: selected })}
                  >
                    <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                    Edit
                  </Btn>
                  <Btn
                    variant="dangerOutline"
                    size="sm"
                    onClick={() => setConfirmTarget({ kind: 'pet', item: selected })}
                    aria-label="Delete animal"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  </Btn>
                  <Btn
                    size="sm"
                    onClick={() => setModal({ kind: 'cat', defaults: { petType: selected._id } })}
                  >
                    <Plus className="w-4 h-4" aria-hidden="true" />
                    Category
                  </Btn>
                </div>
              </div>

              {cats.loading && !cats.data ? (
                <Spinner />
              ) : roots.length === 0 ? (
                <p className="text-xs text-velvet-muted py-4 text-center">No categories yet.</p>
              ) : (
                <ul className="divide-y divide-velvet-line">
                  {roots.map((c) => (
                    <CategoryRow
                      key={c._id}
                      category={c}
                      animalSlug={selected.slug}
                      subcategories={kids(c._id)}
                      onAddSub={(parent) =>
                        setModal({
                          kind: 'cat',
                          defaults: { petType: selected._id, parent: parent._id },
                        })
                      }
                      onEdit={(item) => setModal({ kind: 'cat', item })}
                      onDelete={(item) => setConfirmTarget({ kind: 'cat', item })}
                    />
                  ))}
                </ul>
              )}
            </Card>
          ) : (
            <EmptyState
              icon={FolderTree}
              title="Select an animal"
              description="Select an animal to manage its categories."
            />
          )}
        </div>
      )}

      {modal && (
        <EntityModal
          key={`${modal.kind}-${modal.item?._id || 'new'}-${modal.defaults?.parent || ''}`}
          open
          onClose={() => setModal(null)}
          kind={modal.kind}
          item={modal.item}
          defaults={modal.defaults}
          petTypes={pets.data || []}
          onSaved={refresh}
        />
      )}

      <ConfirmDialog
        open={!!confirmTarget}
        onClose={() => setConfirmTarget(null)}
        title={`Delete ${confirmTarget?.item?.name || ''}`}
        message={`Delete “${confirmTarget?.item?.name || ''}”? This cannot be undone.`}
        confirmLabel="Delete"
        tone="danger"
        busy={deleting}
        onConfirm={confirmDelete}
      />
    </>
  );
}
