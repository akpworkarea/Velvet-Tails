// Colour / size variants (guide §9.6). Every endpoint answers { variants, productInventory }.
import React, { useCallback, useEffect, useState } from 'react';
import { Plus, Grid3x3 } from 'lucide-react';
import api, { errMsg } from '@/services/api';
import { paiseToRupees, rupeesToNumber } from '@/utils/formatters';
import { toast } from '@/utils/toast';
import { tokens } from '@/theme/tokens';
import {
  Btn,
  Field,
  Alert,
  Spinner,
  Modal,
  ConfirmDialog,
} from './ui/kit';
import FormSection from './ui/FormSection';
import RepeatRow from './ui/RepeatRow';
import ColorDot from './ui/ColorDot';
import { inputCls } from './ui/helpers';
import { cn } from '@/utils/cn';
import VariantRow from './catalogue/VariantRow';
import VariantCard from './catalogue/VariantCard';

const DEFAULT_HEX = tokens.colors['velvet-purple'];

const toRow = (v) => ({
  id: v.id,
  sku: v.sku || '',
  colorName: v.color?.name || '',
  colorHex: v.color?.hex || DEFAULT_HEX,
  sizeLabel: v.size?.label || '',
  sizeRange: v.size?.range || '',
  price: paiseToRupees(v.price),
  originalPrice: paiseToRupees(v.originalPrice),
  inventory: String(v.inventory ?? 0),
  imagePublicId: v.imagePublicId || '',
  isActive: v.isActive !== false,
});

const body = (r, { forCreate = false } = {}) => {
  const out = {
    price: rupeesToNumber(r.price),
    originalPrice: rupeesToNumber(r.originalPrice),
    inventory: Number(r.inventory || 0),
    isActive: r.isActive,
    imagePublicId: r.imagePublicId || null,
  };
  if (r.sku) out.sku = r.sku.trim();
  if (r.colorName.trim()) {
    out.colorName = r.colorName.trim();
    out.colorHex = r.colorHex;
  } else if (!forCreate) {
    out.colorName = null;
  }
  if (r.sizeLabel.trim()) {
    out.sizeLabel = r.sizeLabel.trim();
    out.sizeRange = r.sizeRange.trim();
  } else if (!forCreate) {
    out.sizeLabel = null;
  }
  return out;
};

export default function VariantManager({ productId, images = [], stock: productStock = 0, onInventoryChange }) {
  const [rows, setRows] = useState(null);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState('');
  const [adding, setAdding] = useState(false);
  const [gen, setGen] = useState(false);
  const [confirmRow, setConfirmRow] = useState(null);
  const [lastStock, setLastStock] = useState('');
  const base = `/admin/products/${productId}/variants`;

  const apply = useCallback(
    (data) => {
      setRows(data.variants.map(toRow));
      onInventoryChange?.(data.productInventory, data.variants.length);
    },
    [onInventoryChange]
  );

  useEffect(() => {
    api
      .get(base)
      .then(({ data }) => apply(data))
      .catch((e) => {
        setRows([]);
        setError(errMsg(e));
      });
  }, [base, apply]);

  const set = (id, k, v) => setRows((rs) => rs.map((r) => (r.id === id ? { ...r, [k]: v } : r)));

  const save = async (r) => {
    setBusyId(r.id);
    setError('');
    try {
      const { data } = await api.put(`${base}/${r.id}`, body(r));
      apply(data);
      toast.success('Variant saved');
    } catch (e) {
      setError(errMsg(e));
    } finally {
      setBusyId('');
    }
  };

  const confirmDelete = async () => {
    if (!confirmRow) return;
    const target = confirmRow;
    setBusyId(target.id);
    setError('');
    try {
      const { data } = await api.delete(`${base}/${target.id}`, rows.length === 1 ? { data: { stock: Number(lastStock) } } : undefined);
      apply(data);
      setConfirmRow(null);
    } catch (e) {
      setError(errMsg(e));
      setConfirmRow(null);
    } finally {
      setBusyId('');
    }
  };

  if (!rows) return <Spinner />;

  const deletingLast = !!confirmRow && rows.length === 1;
  const validStock = /^\d+$/.test(lastStock);
  const firstWarning = rows.length === 0 && productStock > 0 ? `Current stock ${productStock} will be replaced by the total of the variants.` : '';
  const askDelete = (row) => {
    setLastStock('');
    setConfirmRow(row);
  };

  return (
    <FormSection
      title="Variants"
      right={
        <div className="flex flex-wrap gap-2">
          <Btn variant="outline" size="sm" onClick={() => setGen(true)}>
            <Grid3x3 className="w-4 h-4" aria-hidden="true" />
            Generate grid
          </Btn>
          <Btn size="sm" onClick={() => setAdding(true)}>
            <Plus className="w-4 h-4" aria-hidden="true" />
            Add
          </Btn>
        </div>
      }
    >
      <p className="text-xs text-velvet-muted -mt-2">
        Colour and/or size options. Stock is tracked per variant. Empty price = product price.
      </p>

      {error && <Alert onClose={() => setError('')}>{error}</Alert>}

      {rows.length === 0 ? (
        <p className="text-xs text-velvet-muted py-6 text-center rounded-console-md border border-dashed border-velvet-line bg-velvet-lavender/30">
          No variants. The product uses its own stock.
        </p>
      ) : (
        <>
          <div className="md:hidden space-y-3">
            {rows.map((r) => (
              <VariantCard
                key={r.id}
                row={r}
                images={images}
                busy={busyId === r.id}
                onChange={set}
                onSave={save}
                onDelete={askDelete}
              />
            ))}
          </div>

          <div className="hidden md:block overflow-x-auto rounded-console-md border border-velvet-line">
            <table className="w-full text-[13px] min-w-[920px] border-collapse">
              <thead className="bg-velvet-lavender text-left text-[11px] font-extrabold uppercase tracking-[0.06em] text-velvet-muted border-b border-velvet-line">
                <tr>
                  <th className="p-2.5">Colour</th>
                  <th className="p-2.5">Size</th>
                  <th className="p-2.5">Price ₹</th>
                  <th className="p-2.5">MRP ₹</th>
                  <th className="p-2.5">Stock</th>
                  <th className="p-2.5">Image</th>
                  <th className="p-2.5">SKU</th>
                  <th className="p-2.5">Active</th>
                  <th className="p-2.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-velvet-line bg-white">
                {rows.map((r) => (
                  <VariantRow
                    key={r.id}
                    row={r}
                    images={images}
                    busy={busyId === r.id}
                    onChange={set}
                    onSave={save}
                    onDelete={askDelete}
                  />
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      <AddVariant
        open={adding}
        onClose={() => setAdding(false)}
        warning={firstWarning}
        base={base}
        images={images}
        onDone={(d) => {
          apply(d);
          setAdding(false);
        }}
      />

      <GenerateGrid
        open={gen}
        onClose={() => setGen(false)}
        warning={firstWarning}
        base={base}
        onDone={(d) => {
          apply(d);
          setGen(false);
        }}
      />

      <ConfirmDialog
        isOpen={!!confirmRow && !deletingLast}
        onClose={() => setConfirmRow(null)}
        title="Delete variant"
        message="Delete this variant? This cannot be undone."
        confirmText="Delete"
        type="danger"
        onConfirm={confirmDelete}
      />

      <Modal
        open={deletingLast}
        onClose={() => setConfirmRow(null)}
        title="Delete the last variant?"
        footer={
          <>
            <Btn variant="outline" onClick={() => setConfirmRow(null)}>
              Cancel
            </Btn>
            <Btn busy={!!busyId} disabled={!validStock} onClick={confirmDelete}>
              Delete and save stock
            </Btn>
          </>
        }
      >
        <p className="text-[13px] mb-3">This product will have no variants. It will sell from the stock number you enter here.</p>
        <Field label="How many do you have in stock?" hint="Use 0 if you have none">
          <input className={cn(inputCls, 'tabular-nums')} type="number" min="0" step="1" value={lastStock} onChange={(e) => setLastStock(e.target.value)} />
        </Field>
      </Modal>
    </FormSection>
  );
}

function AddVariant({ open, onClose, base, images, onDone, warning }) {
  const [r, setR] = useState({ ...toRow({}), inventory: '0' });
  const [state, setState] = useState({ busy: false, error: '' });
  const set = (k) => (e) => setR((p) => ({ ...p, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!r.colorName.trim() && !r.sizeLabel.trim()) {
      return setState({ busy: false, error: 'A variant needs a colour and/or a size.' });
    }
    setState({ busy: true, error: '' });
    try {
      const { data } = await api.post(base, body(r, { forCreate: true }));
      setR({ ...toRow({}), inventory: '0' });
      setState({ busy: false, error: '' });
      onDone(data);
    } catch (err) {
      setState({ busy: false, error: errMsg(err) });
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Add variant"
      footer={
        <>
          <Btn variant="outline" onClick={onClose}>
            Cancel
          </Btn>
          <Btn type="submit" form="add-variant-form" busy={state.busy}>
            Add variant
          </Btn>
        </>
      }
    >
      <form id="add-variant-form" onSubmit={submit} className="space-y-4">
        {warning && <Alert tone="warning">{warning}</Alert>}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <Field label="Colour name">
            <input
              className={inputCls}
              value={r.colorName}
              onChange={set('colorName')}
              placeholder="Royal Purple"
            />
          </Field>
          <Field label="Colour">
            <div className="flex items-center gap-2.5">
              <ColorDot color={r.colorHex} />
              <input
                type="color"
                aria-label="Colour swatch"
                value={r.colorHex}
                onChange={(e) =>
                  setR((p) => ({ ...p, colorHex: e.target.value.toUpperCase() }))
                }
                className={cn(inputCls, '!p-1 cursor-pointer')}
              />
            </div>
          </Field>
          <Field label="Size label">
            <input
              className={inputCls}
              value={r.sizeLabel}
              onChange={set('sizeLabel')}
              placeholder="M"
            />
          </Field>
          <Field label="Size range">
            <input
              className={inputCls}
              value={r.sizeRange}
              onChange={set('sizeRange')}
              placeholder='8" – 11"'
            />
          </Field>
          <Field label="Price (₹)" hint="Empty = product price">
            <input
              className={cn(inputCls, 'tabular-nums')}
              type="number"
              min="0"
              step="0.01"
              value={r.price}
              onChange={set('price')}
            />
          </Field>
          <Field label="MRP (₹)">
            <input
              className={cn(inputCls, 'tabular-nums')}
              type="number"
              min="0"
              step="0.01"
              value={r.originalPrice}
              onChange={set('originalPrice')}
            />
          </Field>
          <Field label="Stock">
            <input
              className={cn(inputCls, 'tabular-nums')}
              type="number"
              min="0"
              step="1"
              value={r.inventory}
              onChange={set('inventory')}
            />
          </Field>
          <Field label="Gallery image">
            <select className={inputCls} value={r.imagePublicId} onChange={set('imagePublicId')}>
              <option value="">None</option>
              {images.map((im, i) => (
                <option key={im.publicId} value={im.publicId}>
                  Image {i + 1}
                </option>
              ))}
            </select>
          </Field>
          <Field label="SKU" hint="Auto-generated if empty" className="sm:col-span-2">
            <input className={cn(inputCls, 'font-mono')} value={r.sku} onChange={set('sku')} />
          </Field>
        </div>
        {state.error && <Alert>{state.error}</Alert>}
      </form>
    </Modal>
  );
}

function GenerateGrid({ open, onClose, base, onDone, warning }) {
  const [colors, setColors] = useState([{ name: '', hex: DEFAULT_HEX }]);
  const [sizes, setSizes] = useState([{ label: '', range: '' }]);
  const [stock, setStock] = useState('10');
  const [state, setState] = useState({ busy: false, error: '' });
  const cs = colors.filter((c) => c.name.trim());
  const ss = sizes.filter((s) => s.label.trim());
  const combos = (cs.length ? cs : [null])
    .flatMap((c) => (ss.length ? ss : [null]).map((s) => ({ c, s })))
    .filter((x) => x.c || x.s);

  const submit = async () => {
    if (!combos.length) {
      return setState({ busy: false, error: 'Add at least one colour or size.' });
    }
    if (combos.length > 50) {
      return setState({ busy: false, error: 'Maximum 50 variants per request.' });
    }
    setState({ busy: true, error: '' });
    const variants = combos.map(({ c, s }) => ({
      ...(c ? { colorName: c.name.trim(), colorHex: c.hex } : {}),
      ...(s ? { sizeLabel: s.label.trim(), sizeRange: s.range.trim() } : {}),
      inventory: Number(stock || 0),
    }));
    try {
      const { data } = await api.post(base, { variants });
      setState({ busy: false, error: '' });
      onDone(data);
    } catch (e) {
      setState({ busy: false, error: errMsg(e) });
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Generate colour × size grid"
      wide
      footer={
        <>
          <p className="text-xs text-velvet-muted self-center mr-auto">
            Creates <strong className="text-velvet-plum">{combos.length}</strong> variants
          </p>
          <Btn variant="outline" onClick={onClose}>
            Cancel
          </Btn>
          <Btn onClick={submit} busy={state.busy}>
            Create variants
          </Btn>
        </>
      }
    >
      <div className="space-y-5">
        {warning && <Alert tone="warning">{warning}</Alert>}
        <div className="grid md:grid-cols-2 gap-5">
          <div className="space-y-2.5">
            <p className="font-extrabold uppercase tracking-[0.06em] text-[11px] text-velvet-muted">
              Colours
            </p>
            {colors.map((c, i) => (
              <RepeatRow
                key={i}
                removeLabel={`Remove colour ${i + 1}`}
                disabled={colors.length === 1}
                onRemove={() => setColors((a) => a.filter((_, j) => j !== i))}
              >
                <div className="flex items-center gap-2">
                  <label
                    title="Pick colour"
                    className="relative inline-flex items-center justify-center rounded-full cursor-pointer shrink-0 focus-within:ring-2 focus-within:ring-velvet-purple/25"
                  >
                    <ColorDot color={c.hex} />
                    <input
                      type="color"
                      aria-label="Colour"
                      value={c.hex}
                      onChange={(e) =>
                        setColors((a) =>
                          a.map((x, j) =>
                            j === i ? { ...x, hex: e.target.value.toUpperCase() } : x
                          )
                        )
                      }
                      className="sr-only"
                    />
                  </label>
                  <input
                    className={inputCls}
                    placeholder="Name"
                    aria-label={`Colour ${i + 1} name`}
                    value={c.name}
                    onChange={(e) =>
                      setColors((a) =>
                        a.map((x, j) => (j === i ? { ...x, name: e.target.value } : x))
                      )
                    }
                  />
                </div>
              </RepeatRow>
            ))}
            <Btn
              variant="ghost"
              size="sm"
              onClick={() => setColors((a) => [...a, { name: '', hex: DEFAULT_HEX }])}
            >
              + colour
            </Btn>
          </div>

          <div className="space-y-2.5">
            <p className="font-extrabold uppercase tracking-[0.06em] text-[11px] text-velvet-muted">
              Sizes
            </p>
            {sizes.map((s, i) => (
              <RepeatRow
                key={i}
                removeLabel={`Remove size ${i + 1}`}
                disabled={sizes.length === 1}
                onRemove={() => setSizes((a) => a.filter((_, j) => j !== i))}
              >
                <div className="flex gap-2">
                  <input
                    className={cn(inputCls, '!w-20 shrink-0')}
                    placeholder="M"
                    aria-label={`Size ${i + 1} label`}
                    value={s.label}
                    onChange={(e) =>
                      setSizes((a) =>
                        a.map((x, j) => (j === i ? { ...x, label: e.target.value } : x))
                      )
                    }
                  />
                  <input
                    className={inputCls}
                    placeholder='Range e.g. 8" – 11"'
                    aria-label={`Size ${i + 1} range`}
                    value={s.range}
                    onChange={(e) =>
                      setSizes((a) =>
                        a.map((x, j) => (j === i ? { ...x, range: e.target.value } : x))
                      )
                    }
                  />
                </div>
              </RepeatRow>
            ))}
            <Btn
              variant="ghost"
              size="sm"
              onClick={() => setSizes((a) => [...a, { label: '', range: '' }])}
            >
              + size
            </Btn>
          </div>
        </div>

        <div className="pt-2 border-t border-velvet-line">
          <Field label="Starting stock per variant" className="max-w-[200px]">
            <input
              className={cn(inputCls, 'tabular-nums')}
              type="number"
              min="0"
              value={stock}
              onChange={(e) => setStock(e.target.value)}
            />
          </Field>
        </div>

        {state.error && <Alert>{state.error}</Alert>}
      </div>
    </Modal>
  );
}
