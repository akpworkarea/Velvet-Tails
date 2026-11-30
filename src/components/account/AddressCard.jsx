// Single saved address card in AddressesPage; props: { address, onEdit, onSetDefault, onDelete }.
import React from 'react';
import { Pencil, Trash2, Star } from 'lucide-react';
import StickerCard from '@/components/store/ui/StickerCard';
import Badge from '@/components/store/ui/Badge';
import { cn } from '@/utils/cn';
import { recipes } from '@/theme/recipes';

export default function AddressCard({ address: a, onEdit, onSetDefault, onDelete }) {
  return (
    <StickerCard as="li" fill="white" shadow="sm" className="rounded-3xl p-5 space-y-2">
      <div className="flex items-center justify-between gap-2">
        <span className="font-body font-extrabold uppercase tracking-wider text-xs text-velvet-gold-ink">
          {a.label}
        </span>
        {a.isDefault && <Badge variant="gold">Default</Badge>}
      </div>

      <p className="font-display font-semibold text-lg text-velvet-plum leading-snug">{a.name}</p>
      <p className="text-sm text-velvet-muted leading-relaxed">
        {a.street}, {a.city}, {a.state} {a.pincode}
      </p>
      <p className="text-sm text-velvet-muted font-medium">{a.phone}</p>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-3 mt-3 border-t-2 border-dashed border-velvet-lavender-deep">
        <button
          type="button"
          onClick={() => onEdit(a)}
          className={cn(
            'min-h-[44px] inline-flex items-center gap-1.5 text-sm font-extrabold text-velvet-purple hover:text-velvet-plum underline underline-offset-4 rounded-lg px-1 -ml-1 transition-colors',
            recipes.focusRing
          )}
        >
          <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Edit</span>
        </button>

        {!a.isDefault && (
          <button
            type="button"
            onClick={() => onSetDefault(a._id)}
            className={cn(
              'min-h-[44px] inline-flex items-center gap-1.5 text-sm font-extrabold text-velvet-plum hover:text-velvet-purple underline underline-offset-4 rounded-lg px-1 transition-colors',
              recipes.focusRing
            )}
          >
            <Star className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Make default</span>
          </button>
        )}

        <button
          type="button"
          onClick={() => onDelete(a._id)}
          className={cn(
            'min-h-[44px] inline-flex items-center gap-1.5 text-sm font-extrabold text-velvet-plum hover:text-velvet-purple underline underline-offset-4 rounded-lg px-1 ml-auto transition-colors',
            recipes.focusRing
          )}
        >
          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Delete</span>
        </button>
      </div>
    </StickerCard>
  );
}
