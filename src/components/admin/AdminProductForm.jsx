// Create / edit product (guide §9.5). multipart; MONEY IN RUPEES; variants are added after the product exists.
import React, { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { Plus, Trash2, UploadCloud, ArrowLeft } from 'lucide-react';
import api, { errMsg } from '@/services/api';
import usePageTitle from '@/hooks/usePageTitle';
import { paiseToRupees, rupeesToNumber } from '@/utils/formatters';
import { toast } from '@/utils/toast';
import { PageHeader, Card, Btn, Field, Toggle, Alert, Spinner } from './ui/kit';
import { inputCls, toFormData } from './ui/helpers';
import VariantManager from './VariantManager';

const MAX_IMAGES = 5;
const MAX_BYTES = 5 * 1024 * 1024;
const OK_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const EMPTY = {
  title: '', description: '', shortDescription: '', brandLine: '', price: '', originalPrice: '', inventory: '0',
  petType: '', category: '', subcategory: '', tags: '', badges: '', lifeStage: '', material: '', size: '', color: '',
  isFeatured: false, isBestseller: false, isActive: true,
  dims: { length: '', breadth: '', height: '', weight: '' },
  pers: { enabled: false, label: 'Engraving', maxLines: 2, maxCharsPerLine: 20, fee: '0', required: false, instructions: '' },
  highlights: [], sections: [], related: '',
};

export default function AdminProductForm() {
  const { id } = useParams();
  const editing = !!id;
  const navigate = useNavigate();
  usePageTitle(editing ? 'Edit product · Admin' : 'New product · Admin');

  const [f, setF] = useState(EMPTY);
  const [orig, setOrig] = useState(null);
  const [loading, setLoading] = useState(editing);
  const [petTypes, setPetTypes] = useState([]);
  const [cats, setCats] = useState([]);
  const [subs, setSubs] = useState([]);
  const [existing, setExisting] = useState([]); // [{url, publicId}]
  const [removed, setRemoved] = useState([]);
  const [files, setFiles] = useState([]); // [{ file, url }] – preview URLs are created in the handler, revoked on remove/unmount
  const filesRef = useRef([]);
  useEffect(() => { filesRef.current = files; }, [files]);
  useEffect(() => () => filesRef.current.forEach((f) => URL.revokeObjectURL(f.url)), []);
  const [hasVariants, setHasVariants] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const set = (k) => (e) => setF((p) => ({ ...p, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));
  const nested = (group, k) => (e) => setF((p) => ({ ...p, [group]: { ...p[group], [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value } }));

  useEffect(() => { api.get('/admin/catalog/pet-types').then(({ data }) => setPetTypes(data.petTypes)).catch((e) => setError(errMsg(e))); }, []);

  // load product for edit (public detail endpoint)
  useEffect(() => {
    if (!editing) return;
    api.get(`/products/${id}`).then(({ data }) => {
      const p = data.product;
      setOrig(p);
      setExisting(p.images || []);
      setHasVariants(!!p.hasVariants);
      setF({
        title: p.title || '', description: p.description || '', shortDescription: p.shortDescription || '', brandLine: p.brandLine || '',
        price: paiseToRupees(p.price), originalPrice: p.originalPrice ? paiseToRupees(p.originalPrice) : '', inventory: String(p.inventory ?? 0),
        petType: p.petType?._id || '', category: p.category?._id || '', subcategory: p.subcategory?._id || '',
        tags: (p.tags || []).join(', '), badges: (p.badges || []).join(', '), lifeStage: p.lifeStage || '', material: p.material || '', size: p.size || '', color: p.color || '',
        isFeatured: !!p.isFeatured, isBestseller: !!p.isBestseller, isActive: p.isActive !== false,
        dims: { length: p.dimensions?.length ?? '', breadth: p.dimensions?.breadth ?? '', height: p.dimensions?.height ?? '', weight: p.dimensions?.weight ?? '' },
        pers: p.personalization?.enabled ? { enabled: true, label: p.personalization.label || 'Engraving', maxLines: p.personalization.maxLines, maxCharsPerLine: p.personalization.maxCharsPerLine, fee: paiseToRupees(p.personalization.fee) || '0', required: !!p.personalization.required, instructions: p.personalization.instructions || '' } : EMPTY.pers,
        highlights: (p.highlights || []).map((h) => ({ label: h.label, icon: h.icon || '' })),
        sections: (p.sections || []).map((s) => ({ key: s.key || '', title: s.title, body: s.body })),
        related: (p.relatedProducts || []).map((r) => r._id || r).join(', '),
      });
    }).catch((e) => setError(errMsg(e, 'Product not found'))).finally(() => setLoading(false));
  }, [editing, id]);

  // cascade: animal → categories → subcategories
  useEffect(() => {
    if (!f.petType) return setCats([]);
    api.get('/admin/catalog/categories', { params: { petType: f.petType, parent: 'root' } }).then(({ data }) => setCats(data.categories)).catch(() => setCats([]));
  }, [f.petType]);
  useEffect(() => {
    if (!f.category) return setSubs([]);
    api.get('/admin/catalog/categories', { params: { parent: f.category } }).then(({ data }) => setSubs(data.categories)).catch(() => setSubs([]));
  }, [f.category]);

  const addFiles = (list) => {
    const next = [...files];
    for (const file of Array.from(list)) {
      if (!OK_TYPES.includes(file.type)) { toast.error(`${file.name}: use JPG, PNG or WebP`); continue; }
      if (file.size > MAX_BYTES) { toast.error(`${file.name} is larger than 5 MB`); continue; }
      if (existing.length - removed.length + next.length >= MAX_IMAGES) { toast.error(`Maximum ${MAX_IMAGES} images`); break; }
      next.push({ file, url: URL.createObjectURL(file) });
    }
    setFiles(next);
  };

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    const price = rupeesToNumber(f.price);
    const imgCount = existing.length - removed.length + files.length;
    if (f.title.trim().length < 3) return setError('Title must be at least 3 characters');
    if (f.description.trim().length < 10) return setError('Description must be at least 10 characters');
    if (price === null || price < 0) return setError('Price is required and must be non-negative');
    if (!f.petType || !f.category) return setError('Choose an animal and a category');
    if (imgCount < 1) return setError('At least one image is required');

    const dims = Object.fromEntries(Object.entries(f.dims).filter(([, v]) => v !== '' && v !== null).map(([k, v]) => [k, Number(v)]));
    const payload = {
      title: f.title.trim(), description: f.description.trim(), shortDescription: f.shortDescription.trim(), brandLine: f.brandLine.trim(),
      price, originalPrice: f.originalPrice === '' ? (editing ? 0 : undefined) : rupeesToNumber(f.originalPrice),
      petType: f.petType, category: f.category,
      tags: f.tags, badges: f.badges, lifeStage: f.lifeStage, material: f.material.trim(), size: f.size.trim(), color: f.color.trim(),
      isFeatured: f.isFeatured, isBestseller: f.isBestseller, isActive: f.isActive,
      dimensions: Object.keys(dims).length ? dims : undefined,
      highlights: f.highlights.filter((h) => h.label.trim()).map((h) => ({ label: h.label.trim(), ...(h.icon ? { icon: h.icon } : {}) })),
      sections: f.sections.filter((s) => s.title.trim()).map((s) => ({ ...(s.key ? { key: s.key } : {}), title: s.title.trim(), body: s.body })),
      relatedProducts: f.related.split(',').map((x) => x.trim()).filter(Boolean),
      personalization: f.pers.enabled ? { enabled: true, label: f.pers.label, maxLines: Number(f.pers.maxLines), maxCharsPerLine: Number(f.pers.maxCharsPerLine), fee: Number(f.pers.fee || 0), required: f.pers.required, instructions: f.pers.instructions } : { enabled: false },
    };
    if (f.subcategory) payload.subcategory = f.subcategory; else if (orig?.subcategory?._id) payload.subcategory = '';
    if (!hasVariants) payload.inventory = Number(f.inventory || 0); // variant products take stock per variant
    if (removed.length) payload.removeImages = removed.join(',');

    const fd = toFormData(payload);
    files.forEach((f) => fd.append('images', f.file));
    setBusy(true);
    try {
      if (editing) { await api.put(`/admin/products/${id}`, fd); toast.success('Product updated'); navigate('/admin/products'); }
      else {
        const { data } = await api.post('/admin/products', fd);
        toast.success('Product created. You can now add variants.');
        navigate(`/admin/products/${data.product._id}/edit`);
      }
    } catch (err) { setError(errMsg(err)); window.scrollTo({ top: 0, behavior: 'smooth' }); } finally { setBusy(false); }
  };

  if (loading) return <Spinner />;
  const imgs = existing.filter((im) => !removed.includes(im.publicId));

  return (
    <form onSubmit={submit} className="space-y-6 max-w-4xl">
      <Link to="/admin/products" className="inline-flex items-center gap-1.5 text-xs text-velvet-muted hover:text-velvet-purple"><ArrowLeft className="w-3.5 h-3.5" />All products</Link>
      <PageHeader title={editing ? 'Edit' : 'New'} accent="product" actions={<><Btn variant="ghost" onClick={() => navigate('/admin/products')}>Cancel</Btn><Btn type="submit" busy={busy}>{editing ? 'Save changes' : 'Create product'}</Btn></>} />
      {error && <Alert onClose={() => setError('')}>{error}</Alert>}

      <Card className="p-6 space-y-4">
        <h2 className="font-display font-bold text-lg">Basics</h2>
        <Field label="Title *"><input className={inputCls} value={f.title} onChange={set('title')} maxLength={150} /></Field>
        <div className="grid sm:grid-cols-2 gap-4">
          <Field label="Brand line" hint="Small caps line above the title"><input className={inputCls} value={f.brandLine} onChange={set('brandLine')} maxLength={80} placeholder="THE VELVET TAILS ATELIER" /></Field>
          <Field label="Short description" hint={`${f.shortDescription.length}/300`}><input className={inputCls} value={f.shortDescription} onChange={set('shortDescription')} maxLength={300} /></Field>
        </div>
        <Field label="Description *" hint={`${f.description.length}/2000`}><textarea className={inputCls} rows={5} maxLength={2000} value={f.description} onChange={set('description')} /></Field>
      </Card>

      <Card className="p-6 space-y-4">
        <h2 className="font-display font-bold text-lg">Pricing & stock</h2>
        <div className="grid sm:grid-cols-3 gap-4">
          <Field label="Price (₹) *"><input className={inputCls} type="number" min="0" step="0.01" value={f.price} onChange={set('price')} /></Field>
          <Field label="MRP / original price (₹)" hint="Shown struck through"><input className={inputCls} type="number" min="0" step="0.01" value={f.originalPrice} onChange={set('originalPrice')} /></Field>
          <Field label="Stock" hint={hasVariants ? 'Managed per variant below' : undefined}><input className={inputCls} type="number" min="0" step="1" value={f.inventory} onChange={set('inventory')} disabled={hasVariants} /></Field>
        </div>
      </Card>

      <Card className="p-6 space-y-4">
        <h2 className="font-display font-bold text-lg">Classification</h2>
        <div className="grid sm:grid-cols-3 gap-4">
          <Field label="Animal *"><select className={inputCls} value={f.petType} onChange={(e) => setF((p) => ({ ...p, petType: e.target.value, category: '', subcategory: '' }))}><option value="">Choose…</option>{petTypes.map((p) => <option key={p._id} value={p._id}>{p.name}{p.isActive ? '' : ' (inactive)'}</option>)}</select></Field>
          <Field label="Category *"><select className={inputCls} value={f.category} onChange={(e) => setF((p) => ({ ...p, category: e.target.value, subcategory: '' }))} disabled={!f.petType}><option value="">Choose…</option>{cats.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}</select></Field>
          <Field label="Subcategory"><select className={inputCls} value={f.subcategory} onChange={set('subcategory')} disabled={!subs.length}><option value="">None</option>{subs.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}</select></Field>
        </div>
        <div className="grid sm:grid-cols-4 gap-4">
          <Field label="Life stage"><select className={inputCls} value={f.lifeStage} onChange={set('lifeStage')}><option value="">Any</option>{['puppy', 'kitten', 'adult', 'senior'].map((x) => <option key={x} value={x}>{x}</option>)}</select></Field>
          <Field label="Material"><input className={inputCls} value={f.material} onChange={set('material')} /></Field>
          <Field label="Size (simple products)"><input className={inputCls} value={f.size} onChange={set('size')} /></Field>
          <Field label="Colour (simple products)"><input className={inputCls} value={f.color} onChange={set('color')} /></Field>
        </div>
        <div className="grid sm:grid-cols-2 gap-4">
          <Field label="Tags" hint="Comma separated"><input className={inputCls} value={f.tags} onChange={set('tags')} placeholder="gift, handmade" /></Field>
          <Field label="Badges" hint="Free labels shown on cards"><input className={inputCls} value={f.badges} onChange={set('badges')} placeholder="Handcrafted" /></Field>
        </div>
        <div className="flex flex-wrap gap-6 pt-1"><Toggle checked={f.isActive} onChange={(v) => setF((p) => ({ ...p, isActive: v }))} label="Active (visible in store)" /><Toggle checked={f.isFeatured} onChange={(v) => setF((p) => ({ ...p, isFeatured: v }))} label="Featured" /><Toggle checked={f.isBestseller} onChange={(v) => setF((p) => ({ ...p, isBestseller: v }))} label="Bestseller" /></div>
      </Card>

      <Card className="p-6 space-y-4">
        <h2 className="font-display font-bold text-lg">Images <span className="text-xs font-normal text-velvet-muted">({imgs.length + files.length}/{MAX_IMAGES}) JPG, PNG or WebP, ≤ 5 MB</span></h2>
        <div className="flex flex-wrap gap-3">
          {imgs.map((im) => (
            <div key={im.publicId} className="relative w-24 h-24 rounded-xl overflow-hidden border border-velvet-line"><img src={im.url} alt="" className="w-full h-full object-cover" />
              <button type="button" aria-label="Remove image" onClick={() => setRemoved((r) => [...r, im.publicId])} className="absolute top-1 right-1 w-6 h-6 rounded-full bg-white/90 text-red-600 flex items-center justify-center shadow"><Trash2 className="w-3.5 h-3.5" /></button></div>
          ))}
          {files.map((f, i) => (
            <div key={f.url} className="relative w-24 h-24 rounded-xl overflow-hidden border-2 border-velvet-purple/40"><img src={f.url} alt="" className="w-full h-full object-cover" />
              <span className="absolute bottom-0 inset-x-0 text-center text-[9px] font-bold bg-velvet-purple text-white">NEW</span>
              <button type="button" aria-label="Remove new image" onClick={() => { URL.revokeObjectURL(f.url); setFiles((a) => a.filter((_, j) => j !== i)); }} className="absolute top-1 right-1 w-6 h-6 rounded-full bg-white/90 text-red-600 flex items-center justify-center shadow"><Trash2 className="w-3.5 h-3.5" /></button></div>
          ))}
          {imgs.length + files.length < MAX_IMAGES && (
            <label className="w-24 h-24 rounded-xl border-2 border-dashed border-velvet-line hover:border-velvet-purple text-velvet-muted hover:text-velvet-purple flex flex-col items-center justify-center gap-1 cursor-pointer text-[10px] font-semibold"><UploadCloud className="w-5 h-5" />Add<input type="file" accept={OK_TYPES.join(',')} multiple className="sr-only" onChange={(e) => { addFiles(e.target.files); e.target.value = ''; }} /></label>
          )}
        </div>
        {removed.length > 0 && <p className="text-xs text-amber-700">{removed.length} image(s) will be deleted when you save.</p>}
      </Card>

      <Card className="p-6 space-y-4">
        <div className="flex items-center justify-between"><h2 className="font-display font-bold text-lg">Engraving / personalisation</h2><Toggle checked={f.pers.enabled} onChange={(v) => setF((p) => ({ ...p, pers: { ...p.pers, enabled: v } }))} label="Enabled" /></div>
        {f.pers.enabled && (
          <div className="grid sm:grid-cols-4 gap-4">
            <Field label="Label"><input className={inputCls} value={f.pers.label} onChange={nested('pers', 'label')} /></Field>
            <Field label="Max lines (1–6)"><input className={inputCls} type="number" min="1" max="6" value={f.pers.maxLines} onChange={nested('pers', 'maxLines')} /></Field>
            <Field label="Chars / line (1–60)"><input className={inputCls} type="number" min="1" max="60" value={f.pers.maxCharsPerLine} onChange={nested('pers', 'maxCharsPerLine')} /></Field>
            <Field label="Fee per unit (₹)" hint="0 = included"><input className={inputCls} type="number" min="0" step="0.01" value={f.pers.fee} onChange={nested('pers', 'fee')} /></Field>
            <Field label="Instructions" className="sm:col-span-3"><input className={inputCls} value={f.pers.instructions} onChange={nested('pers', 'instructions')} /></Field>
            <div className="flex items-end pb-2"><Toggle checked={f.pers.required} onChange={(v) => setF((p) => ({ ...p, pers: { ...p.pers, required: v } }))} label="Required" /></div>
          </div>
        )}
      </Card>

      <Card className="p-6 space-y-4">
        <div className="flex items-center justify-between"><h2 className="font-display font-bold text-lg">Highlights <span className="text-xs font-normal text-velvet-muted">(max 8)</span></h2>{f.highlights.length < 8 && <Btn variant="outline" onClick={() => setF((p) => ({ ...p, highlights: [...p.highlights, { label: '', icon: '' }] }))}><Plus className="w-4 h-4" />Add</Btn>}</div>
        {f.highlights.map((h, i) => (
          <div key={i} className="flex gap-2"><input className={inputCls} maxLength={80} placeholder="Free engraving" value={h.label} onChange={(e) => setF((p) => ({ ...p, highlights: p.highlights.map((x, j) => (j === i ? { ...x, label: e.target.value } : x)) }))} /><Btn variant="dangerOutline" aria-label="Remove highlight" onClick={() => setF((p) => ({ ...p, highlights: p.highlights.filter((_, j) => j !== i) }))}><Trash2 className="w-4 h-4" /></Btn></div>
        ))}
      </Card>

      <Card className="p-6 space-y-4">
        <div className="flex items-center justify-between"><h2 className="font-display font-bold text-lg">Info sections <span className="text-xs font-normal text-velvet-muted">(accordions, max 10)</span></h2>{f.sections.length < 10 && <Btn variant="outline" onClick={() => setF((p) => ({ ...p, sections: [...p.sections, { key: '', title: '', body: '' }] }))}><Plus className="w-4 h-4" />Add</Btn>}</div>
        {f.sections.map((s, i) => (
          <div key={i} className="space-y-2 p-4 rounded-xl border border-velvet-line">
            <div className="flex gap-2"><input className={inputCls} placeholder="Title (e.g. Materials)" value={s.title} onChange={(e) => setF((p) => ({ ...p, sections: p.sections.map((x, j) => (j === i ? { ...x, title: e.target.value } : x)) }))} /><Btn variant="dangerOutline" aria-label="Remove section" onClick={() => setF((p) => ({ ...p, sections: p.sections.filter((_, j) => j !== i) }))}><Trash2 className="w-4 h-4" /></Btn></div>
            <textarea className={inputCls} rows={3} maxLength={4000} placeholder="Body" value={s.body} onChange={(e) => setF((p) => ({ ...p, sections: p.sections.map((x, j) => (j === i ? { ...x, body: e.target.value } : x)) }))} />
          </div>
        ))}
      </Card>

      <Card className="p-6 space-y-4">
        <h2 className="font-display font-bold text-lg">Shipping dimensions & related</h2>
        <div className="grid sm:grid-cols-4 gap-4">{[['length', 'Length (cm)'], ['breadth', 'Breadth (cm)'], ['height', 'Height (cm)'], ['weight', 'Weight (kg)']].map(([k, l]) => <Field key={k} label={l}><input className={inputCls} type="number" min="0" step="0.01" value={f.dims[k]} onChange={nested('dims', k)} /></Field>)}</div>
        <Field label="Related product IDs" hint="Comma separated, max 12 (shown under “Complete the look”)"><input className={inputCls} value={f.related} onChange={set('related')} /></Field>
      </Card>

      <div className="flex gap-3 sticky bottom-4 justify-end"><Btn variant="outline" onClick={() => navigate('/admin/products')} className="bg-white">Cancel</Btn><Btn type="submit" busy={busy}>{editing ? 'Save changes' : 'Create product'}</Btn></div>

      {editing ? (
        <VariantManager productId={id} images={existing} onInventoryChange={(_inv, n) => setHasVariants(n > 0)} />
      ) : (
        <Card className="p-5 text-xs text-velvet-muted">Colour/size variants can be added right after the product is created.</Card>
      )}
    </form>
  );
}
