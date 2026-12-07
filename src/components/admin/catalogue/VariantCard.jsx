// Mobile variant card with ColorDot swatch, header Toggle, 2-column field grid, and equal-width Save/Delete buttons; props: { row, images, busy, onChange, onSave, onDelete }.
import React from 'react';
import { Save, Trash2 } from 'lucide-react';
import Card from '../ui/Card';
import Btn from '../ui/Btn';
import Field from '../ui/Field';
import Toggle from '../ui/Toggle';
import ColorDot from '../ui/ColorDot';
import { inputCls } from '../ui/helpers';
import { cn } from '@/utils/cn';

export default function VariantCard({ row, images, busy, onChange, onSave, onDelete }) {
  const heading = [row.colorName, row.sizeLabel].filter(Boolean).join(' / ') || 'Unnamed variant';

  return (
    <Card className={cn('!p-4 space-y-3.5', !row.isActive && 'opacity-75')}>
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <label
            title="Pick colour"
            className="relative inline-flex items-center justify-center rounded-full cursor-pointer shrink-0 focus-within:ring-2 focus-within:ring-velvet-purple/25"
          >
            <ColorDot color={row.colorHex} />
            <input
              type="color"
              aria-label="Colour"
              value={row.colorHex}
              onChange={(e) => onChange(row.id, 'colorHex', e.target.value.toUpperCase())}
              className="sr-only"
            />
          </label>
          <div className="min-w-0">
            <p className="font-bold text-sm text-velvet-plum truncate">{heading}</p>
            {row.sku && <p className="text-[11px] font-mono text-velvet-muted truncate">{row.sku}</p>}
          </div>
        </div>
        <Toggle
          checked={row.isActive}
          onChange={(v) => onChange(row.id, 'isActive', v)}
          label="Active"
          className="shrink-0"
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Field label="Colour name">
          <input
            className={inputCls}
            value={row.colorName}
            onChange={(e) => onChange(row.id, 'colorName', e.target.value)}
            placeholder="Royal Purple"
          />
        </Field>
        <Field label="Size label">
          <input
            className={inputCls}
            value={row.sizeLabel}
            onChange={(e) => onChange(row.id, 'sizeLabel', e.target.value)}
            placeholder="M"
          />
        </Field>
        <Field label="Size range">
          <input
            className={inputCls}
            value={row.sizeRange}
            onChange={(e) => onChange(row.id, 'sizeRange', e.target.value)}
            placeholder='8" – 11"'
          />
        </Field>
        <Field label="Stock">
          <input
            className={cn(inputCls, 'tabular-nums')}
            type="number"
            min="0"
            step="1"
            value={row.inventory}
            onChange={(e) => onChange(row.id, 'inventory', e.target.value)}
          />
        </Field>
        <Field label="Price (₹)">
          <input
            className={cn(inputCls, 'tabular-nums')}
            type="number"
            min="0"
            step="0.01"
            value={row.price}
            onChange={(e) => onChange(row.id, 'price', e.target.value)}
            placeholder="Product price"
          />
        </Field>
        <Field label="MRP (₹)">
          <input
            className={cn(inputCls, 'tabular-nums')}
            type="number"
            min="0"
            step="0.01"
            value={row.originalPrice}
            onChange={(e) => onChange(row.id, 'originalPrice', e.target.value)}
          />
        </Field>
        <Field label="Image">
          <select
            className={inputCls}
            value={row.imagePublicId}
            onChange={(e) => onChange(row.id, 'imagePublicId', e.target.value)}
          >
            <option value="">—</option>
            {images.map((im, i) => (
              <option key={im.publicId} value={im.publicId}>
                Image {i + 1}
              </option>
            ))}
          </select>
        </Field>
        <Field label="SKU">
          <input
            className={cn(inputCls, 'font-mono')}
            value={row.sku}
            onChange={(e) => onChange(row.id, 'sku', e.target.value)}
          />
        </Field>
      </div>

      <div className="grid grid-cols-2 gap-2.5 pt-2 border-t border-velvet-line">
        <Btn
          variant="primary"
          size="sm"
          busy={busy}
          onClick={() => onSave(row)}
          className="w-full"
        >
          <Save className="w-4 h-4" aria-hidden="true" />
          Save
        </Btn>
        <Btn
          variant="dangerOutline"
          size="sm"
          onClick={() => onDelete(row)}
          className="w-full"
        >
          <Trash2 className="w-4 h-4" aria-hidden="true" />
          Delete
        </Btn>
      </div>
    </Card>
  );
}
