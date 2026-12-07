// Root category row with action buttons and indented subcategory list; props: { category, animalSlug, subcategories = [], onAddSub, onEdit, onDelete }.
import React from 'react';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import Btn from '../ui/Btn';
import StatusPill from '../ui/StatusPill';

export default function CategoryRow({
  category,
  animalSlug,
  subcategories = [],
  onAddSub,
  onEdit,
  onDelete,
}) {
  return (
    <li className="py-3.5 first:pt-1 last:pb-1">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex-1 min-w-[200px]">
          <div className="flex flex-wrap items-center gap-2">
            <p className="font-bold text-sm text-velvet-plum">{category.name}</p>
            {!category.isActive && <StatusPill tone="warn">Off</StatusPill>}
          </div>
          <p className="text-[11.5px] text-velvet-muted mt-0.5">
            /{animalSlug}/{category.slug}
            {typeof category.productCount === 'number' && ` · ${category.productCount} products`}
            {category.group ? ` · group “${category.group}”` : ''}
          </p>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <Btn variant="ghost" size="sm" onClick={() => onAddSub(category)}>
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            Sub
          </Btn>
          <Btn
            variant="ghost"
            size="sm"
            onClick={() => onEdit(category)}
            aria-label="Edit"
            className="!px-2.5"
          >
            <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
          </Btn>
          <Btn
            variant="ghost"
            size="sm"
            onClick={() => onDelete(category)}
            aria-label="Delete"
            className="!px-2.5 !text-velvet-plum underline decoration-1 underline-offset-2"
          >
            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
          </Btn>
        </div>
      </div>

      {subcategories.length > 0 && (
        <ul className="ml-4 sm:ml-6 mt-2.5 space-y-1.5 border-l-2 border-velvet-line pl-4">
          {subcategories.map((sub) => (
            <li key={sub._id} className="flex items-center justify-between gap-2 text-xs py-1">
              <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                <span className="font-semibold text-velvet-ink">{sub.name}</span>
                {typeof sub.productCount === 'number' && (
                  <span className="text-velvet-muted tabular-nums">· {sub.productCount}</span>
                )}
                {!sub.isActive && <StatusPill tone="warn">Off</StatusPill>}
              </div>

              <div className="flex items-center gap-1 shrink-0">
                <Btn
                  variant="ghost"
                  size="sm"
                  onClick={() => onEdit(sub)}
                  aria-label="Edit"
                  className="!px-2"
                >
                  <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                </Btn>
                <Btn
                  variant="ghost"
                  size="sm"
                  onClick={() => onDelete(sub)}
                  aria-label="Delete"
                  className="!px-2 !text-velvet-plum underline decoration-1 underline-offset-2"
                >
                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                </Btn>
              </div>
            </li>
          ))}
        </ul>
      )}
    </li>
  );
}
