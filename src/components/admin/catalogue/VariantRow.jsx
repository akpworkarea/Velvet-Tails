// Desktop variant table row with interactive ColorDot picker, compact tabular inputs, active Toggle, and Save/Delete icon buttons; props: { row, images, busy, onChange, onSave, onDelete }.
import React from 'react';
import { Save, Trash2 } from 'lucide-react';
import Btn from '../ui/Btn';
import Toggle from '../ui/Toggle';
import ColorDot from '../ui/ColorDot';
import { inputCls } from '../ui/helpers';
import { cn } from '@/utils/cn';

const cellCls = cn(inputCls, 'md:!min-h-[36px] !py-1.5 !px-2.5 !text-[13px]');

export default function VariantRow({ row, images, busy, onChange, onSave, onDelete }) {
  return (
    <tr className={cn('transition-colors duration-fast hover:bg-velvet-lavender/35', !row.isActive && 'opacity-60')}>
      <td className="p-2.5">
        <div className="flex items-center gap-2 min-w-[155px]">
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
          <input
            className={cellCls}
            value={row.colorName}
            onChange={(e) => onChange(row.id, 'colorName', e.target.value)}
            placeholder="Royal Purple"
            aria-label="Colour name"
          />
        </div>
      </td>

      <td className="p-2.5">
        <div className="flex items-center gap-1.5 min-w-[165px]">
          <input
            className={cn(cellCls, '!w-16 shrink-0')}
            value={row.sizeLabel}
            onChange={(e) => onChange(row.id, 'sizeLabel', e.target.value)}
            placeholder="M"
            aria-label="Size label"
          />
          <input
            className={cellCls}
            value={row.sizeRange}
            onChange={(e) => onChange(row.id, 'sizeRange', e.target.value)}
            placeholder='8" – 11"'
            aria-label="Size range"
          />
        </div>
      </td>

      <td className="p-2.5">
        <input
          className={cn(cellCls, '!w-28 tabular-nums')}
          type="number"
          min="0"
          step="0.01"
          value={row.price}
          onChange={(e) => onChange(row.id, 'price', e.target.value)}
          placeholder="Product price"
          aria-label="Price in rupees"
        />
      </td>

      <td className="p-2.5">
        <input
          className={cn(cellCls, '!w-24 tabular-nums')}
          type="number"
          min="0"
          step="0.01"
          value={row.originalPrice}
          onChange={(e) => onChange(row.id, 'originalPrice', e.target.value)}
          aria-label="MRP in rupees"
        />
      </td>

      <td className="p-2.5">
        <input
          className={cn(cellCls, '!w-20 tabular-nums')}
          type="number"
          min="0"
          step="1"
          value={row.inventory}
          onChange={(e) => onChange(row.id, 'inventory', e.target.value)}
          aria-label="Stock"
        />
      </td>

      <td className="p-2.5">
        <select
          className={cn(cellCls, '!w-28')}
          value={row.imagePublicId}
          onChange={(e) => onChange(row.id, 'imagePublicId', e.target.value)}
          aria-label="Gallery image"
        >
          <option value="">—</option>
          {images.map((im, i) => (
            <option key={im.publicId} value={im.publicId}>
              Image {i + 1}
            </option>
          ))}
        </select>
      </td>

      <td className="p-2.5">
        <input
          className={cn(cellCls, '!w-36 font-mono')}
          value={row.sku}
          onChange={(e) => onChange(row.id, 'sku', e.target.value)}
          aria-label="SKU"
        />
      </td>

      <td className="p-2.5">
        <Toggle
          checked={row.isActive}
          onChange={(v) => onChange(row.id, 'isActive', v)}
          label="Active"
          className="[&>span:last-child]:sr-only"
        />
      </td>

      <td className="p-2.5 text-right">
        <div className="inline-flex items-center justify-end gap-1.5">
          <Btn
            variant="outline"
            busy={busy}
            onClick={() => onSave(row)}
            aria-label="Save variant"
            className="!w-10 !h-10 !min-w-[40px] !min-h-[40px] !px-0"
          >
            <Save className="w-4 h-4" aria-hidden="true" />
          </Btn>
          <Btn
            variant="dangerOutline"
            onClick={() => onDelete(row)}
            aria-label="Delete variant"
            className="!w-10 !h-10 !min-w-[40px] !min-h-[40px] !px-0"
          >
            <Trash2 className="w-4 h-4" aria-hidden="true" />
          </Btn>
        </div>
      </td>
    </tr>
  );
}
