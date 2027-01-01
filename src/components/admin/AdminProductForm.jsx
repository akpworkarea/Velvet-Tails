// Create / edit product (guide §9.5). multipart; MONEY IN RUPEES; variants are added after the product exists.
import React, { useEffect, useRef, useState, useCallback } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import api, { errMsg } from '@/services/api';
import usePageTitle from '@/hooks/usePageTitle';
import { paiseToRupees, rupeesToNumber } from '@/utils/formatters';
import { toast } from '@/utils/toast';
import {
  PageHeader,
  Btn,
  Alert,
  Spinner,
  StickyActionBar,
} from './ui/kit';
import FormSection from './ui/FormSection';
import ImageGrid from './ui/ImageGrid';
import { toFormData } from './ui/helpers';
import VariantManager from './VariantManager';
import ProductBasicsCard from './catalogue/ProductBasicsCard';
import PricingCard from './catalogue/PricingCard';
import ClassificationCard from './catalogue/ClassificationCard';
import VisibilityCard from './catalogue/VisibilityCard';
import EngravingCard from './catalogue/EngravingCard';
import HighlightsCard from './catalogue/HighlightsCard';
import InfoSectionsCard from './catalogue/InfoSectionsCard';
import ShippingCard from './catalogue/ShippingCard';

const MAX_IMAGES = 5;
const MAX_BYTES = 5 * 1024 * 1024;
const OK_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const EMPTY = {
  title: '', productCode: '', description: '', shortDescription: '', brandLine: '', price: '', originalPrice: '', inventory: '0',
  petType: '', category: '', subcategory: '', tags: '', badges: '', lifeStage: '', material: '', size: '', color: '',
  isFeatured: false, isBestseller: false, isActive: true,
  dims: { length: '', breadth: '', height: '', weight: '' },
  pers: { enabled: false, label: 'Engraving', maxLines: 2, maxCharsPerLine: 20, fee: '0', required: false, instructions: '' },
  highlights: [], sections: [], related: [],
};

export default function AdminProductForm() {
  const { id } = useParams();
  const editing = !!id;
  const navigate = useNavigate();
  usePageTitle(editing ? 'Edit product · Admin' : 'New product · Admin');

  const [f, setF] = useState(EMPTY);
  const [orig, setOrig] = useState(null);
  const [relatedKnown, setRelatedKnown] = useState([]);
  const [loading, setLoading] = useState(editing);
  const [petTypes, setPetTypes] = useState([]);
  const [cats, setCats] = useState([]);
  const [subs, setSubs] = useState([]);
  const [existing, setExisting] = useState([]); // [{url, publicId}]
  const [removed, setRemoved] = useState([]);
  const [files, setFiles] = useState([]); // [{ file, url }]
  const filesRef = useRef([]);
  useEffect(() => { filesRef.current = files; }, [files]);
  useEffect(() => () => filesRef.current.forEach((item) => URL.revokeObjectURL(item.url)), []);
  const [hasVariants, setHasVariants] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const set = (k) => (e) => setF((p) => ({ ...p, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));
  // stable, so the variants section does not reload on every keystroke
  const onVariantStock = useCallback((inventory, count) => {
    setHasVariants(count > 0);
    setF((p) => (p.inventory === String(inventory ?? 0) ? p : { ...p, inventory: String(inventory ?? 0) }));
  }, []);
  const nested = (group, k) => (e) => setF((p) => ({ ...p, [group]: { ...p[group], [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value } }));

  useEffect(() => { api.get('/admin/catalog/pet-types').then(({ data }) => setPetTypes(data.petTypes)).catch((e) => setError(errMsg(e))); }, []);

  useEffect(() => {
    if (!editing) return;
    // the admin endpoint also opens INACTIVE products and sends the related products back (the public one does not)
    api.get(`/admin/products/${id}`).then(({ data }) => {
      const p = data.product;
      setOrig(p);
      setRelatedKnown(p.relatedProducts || []);
      setExisting(p.images || []);
      setHasVariants(!!p.hasVariants);
      setF({
        title: p.title || '', productCode: p.productCode || '', description: p.description || '', shortDescription: p.shortDescription || '', brandLine: p.brandLine || '',
        price: paiseToRupees(p.price), originalPrice: p.originalPrice ? paiseToRupees(p.originalPrice) : '', inventory: String(p.inventory ?? 0),
        petType: p.petType?._id || '', category: p.category?._id || '', subcategory: p.subcategory?._id || '',
        tags: (p.tags || []).join(', '), badges: (p.badges || []).join(', '), lifeStage: p.lifeStage || '', material: p.material || '', size: p.size || '', color: p.color || '',
        isFeatured: !!p.isFeatured, isBestseller: !!p.isBestseller, isActive: p.isActive !== false,
        dims: { length: p.dimensions?.length ?? '', breadth: p.dimensions?.breadth ?? '', height: p.dimensions?.height ?? '', weight: p.dimensions?.weight ?? '' },
        pers: p.personalization?.enabled ? { enabled: true, label: p.personalization.label || 'Engraving', maxLines: p.personalization.maxLines, maxCharsPerLine: p.personalization.maxCharsPerLine, fee: paiseToRupees(p.personalization.fee) || '0', required: !!p.personalization.required, instructions: p.personalization.instructions || '' } : EMPTY.pers,
        highlights: (p.highlights || []).map((h) => ({ label: h.label, icon: h.icon || '' })),
        sections: (p.sections || []).map((s) => ({ key: s.key || '', title: s.title, body: s.body })),
        related: (p.relatedProducts || []).map((r) => String(r._id || r)),
      });
    }).catch((e) => setError(errMsg(e, 'Product not found'))).finally(() => setLoading(false));
  }, [editing, id]);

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
    const code = (f.productCode || '').trim().toUpperCase();
    if (!editing && code && !/^[A-Z0-9][A-Z0-9_-]{0,29}$/.test(code)) return setError('Product code: letters, numbers, dash and underscore only (max 30)');
    if (!editing && code.startsWith('VT-')) return setError('Codes starting with VT- are made automatically. Leave the code empty, or use another one.');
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
      relatedProducts: f.related,
      personalization: f.pers.enabled ? { enabled: true, label: f.pers.label, maxLines: Number(f.pers.maxLines), maxCharsPerLine: Number(f.pers.maxCharsPerLine), fee: Number(f.pers.fee || 0), required: f.pers.required, instructions: f.pers.instructions } : { enabled: false },
    };
    if (!editing && code) payload.productCode = code;
    if (f.subcategory) payload.subcategory = f.subcategory; else if (orig?.subcategory?._id) payload.subcategory = '';
    if (!hasVariants) payload.inventory = Number(f.inventory || 0);
    if (removed.length) payload.removeImages = removed.join(',');

    const fd = toFormData(payload);
    files.forEach((item) => fd.append('images', item.file));
    setBusy(true);
    try {
      if (editing) { await api.put(`/admin/products/${id}`, fd); toast.success('Product updated'); navigate('/admin/products'); }
      else {
        const { data } = await api.post('/admin/products', fd);
        toast.success('Product created.');
        navigate(`/admin/products/${data.product._id}`, { state: { created: true } });
      }
    } catch (err) { setError(errMsg(err)); window.scrollTo({ top: 0, behavior: 'smooth' }); } finally { setBusy(false); }
  };

  if (loading) return <Spinner />;
  const imgs = existing.filter((im) => !removed.includes(im.publicId));
  const saveLabel = editing ? 'Save changes' : 'Create product';

  return (
    <form onSubmit={submit} className="space-y-5 pb-24 lg:pb-6 scroll-pb-28">
      <div>
        <Link
          to="/admin/products"
          className="inline-flex items-center gap-1.5 min-h-console-touch md:min-h-0 py-1 text-xs font-extrabold text-velvet-muted hover:text-velvet-purple rounded transition-colors duration-fast focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-velvet-purple/20 mb-2"
        >
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          Back to Products
        </Link>

        <PageHeader
          title={editing ? 'Edit' : 'New'}
          accent="product"
          actions={
            <>
              <Btn variant="outline" onClick={() => navigate('/admin/products')}>
                Cancel
              </Btn>
              <Btn type="submit" busy={busy}>
                {saveLabel}
              </Btn>
            </>
          }
        />
      </div>

      {error && <Alert onClose={() => setError('')}>{error}</Alert>}

      <div className="flex flex-col gap-5 lg:grid lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-5 lg:items-start">
        <div className="contents lg:flex lg:flex-col lg:gap-5">
          <div className="order-1 lg:order-none">
            <ProductBasicsCard values={f} onChangeField={set} editing={editing} savedCode={orig?.productCode || ''} />
          </div>

          <div className="order-2 lg:order-none">
            <PricingCard values={f} onChangeField={set} hasVariants={hasVariants} />
          </div>

          <div className="order-6 lg:order-none">
            <EngravingCard
              pers={f.pers}
              onToggleEnabled={(v) => setF((p) => ({ ...p, pers: { ...p.pers, enabled: v } }))}
              onChangeNested={(field) => nested('pers', field)}
              onToggleRequired={(v) => setF((p) => ({ ...p, pers: { ...p.pers, required: v } }))}
            />
          </div>

          <div className="order-7 lg:order-none">
            <HighlightsCard
              highlights={f.highlights}
              onAdd={() => setF((p) => ({ ...p, highlights: [...p.highlights, { label: '', icon: '' }] }))}
              onChangeItem={(idx, val) =>
                setF((p) => ({
                  ...p,
                  highlights: p.highlights.map((x, j) => (j === idx ? { ...x, label: val } : x)),
                }))
              }
              onRemoveItem={(idx) =>
                setF((p) => ({ ...p, highlights: p.highlights.filter((_, j) => j !== idx) }))
              }
            />
          </div>

          <div className="order-8 lg:order-none">
            <InfoSectionsCard
              sections={f.sections}
              onAdd={() => setF((p) => ({ ...p, sections: [...p.sections, { key: '', title: '', body: '' }] }))}
              onChangeField={(idx, key, val) =>
                setF((p) => ({
                  ...p,
                  sections: p.sections.map((x, j) => (j === idx ? { ...x, [key]: val } : x)),
                }))
              }
              onRemoveSection={(idx) =>
                setF((p) => ({ ...p, sections: p.sections.filter((_, j) => j !== idx) }))
              }
            />
          </div>

          <div className="order-9 lg:order-none">
            {editing ? (
              <VariantManager
                productId={id}
                images={existing}
                stock={Number(f.inventory || 0)}
                onInventoryChange={onVariantStock}
              />
            ) : (
              <FormSection title="Variants">
                <p className="text-xs text-velvet-muted">
                  Colour/size variants can be added right after the product is created.
                </p>
              </FormSection>
            )}
          </div>

          <div className="order-10 lg:order-none">
            <ShippingCard
              dims={f.dims}
              related={f.related}
              relatedKnown={relatedKnown}
              productId={id}
              onChangeDim={(k) => nested('dims', k)}
              onChangeRelated={(ids) => setF((p) => ({ ...p, related: ids }))}
            />
          </div>
        </div>

        <div className="contents lg:flex lg:flex-col lg:gap-5">
          <div className="order-5 lg:order-none">
            <VisibilityCard
              isActive={f.isActive}
              isFeatured={f.isFeatured}
              isBestseller={f.isBestseller}
              onToggle={(k, v) => setF((p) => ({ ...p, [k]: v }))}
            />
          </div>

          <div className="order-3 lg:order-none">
            <ClassificationCard
              values={f}
              petTypes={petTypes}
              cats={cats}
              subs={subs}
              onPetTypeChange={(e) =>
                setF((p) => ({ ...p, petType: e.target.value, category: '', subcategory: '' }))
              }
              onCategoryChange={(e) =>
                setF((p) => ({ ...p, category: e.target.value, subcategory: '' }))
              }
              onChangeField={set}
            />
          </div>

          <div className="order-4 lg:order-none">
            <FormSection
              title="Images"
              meta={`(${imgs.length + files.length}/${MAX_IMAGES}) JPG, PNG or WebP, ≤ 5 MB`}
            >
              <ImageGrid
                existing={imgs}
                files={files}
                max={MAX_IMAGES}
                accept={OK_TYPES.join(',')}
                onAddFiles={addFiles}
                onRemoveExisting={(publicId) => setRemoved((r) => [...r, publicId])}
                onRemoveFile={(idx, item) => {
                  URL.revokeObjectURL(item.url);
                  setFiles((a) => a.filter((_, j) => j !== idx));
                }}
                removedCount={removed.length}
              />
            </FormSection>
          </div>
        </div>
      </div>

      <StickyActionBar
        floating
        actions={
          <>
            <Btn variant="outline" onClick={() => navigate('/admin/products')}>
              Cancel
            </Btn>
            <Btn type="submit" busy={busy}>
              {saveLabel}
            </Btn>
          </>
        }
      />
    </form>
  );
}
