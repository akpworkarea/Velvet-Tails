// One cart line – works for server lines and guest lines; props: { line, saved = false }.
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Pencil, PawPrint } from 'lucide-react';
import { setLineQuantity, removeLine, saveForLater, moveToCart, setLineEngraving, selectCartBusy } from '@/features/cartSlice';
import { formatPrice } from '@/utils/formatters';
import { optimizeCloudinaryUrl } from '@/utils/cloudinary';
import { ENGRAVING_ALLOWED } from '@/utils/guestStore';
import { toast } from '@/utils/toast';
import { cn } from '@/utils/cn';
import { recipes } from '@/theme/recipes';
import Stepper from '../ui/Stepper';
import Button from '../ui/Button';
import InlineAlert from '../ui/InlineAlert';

export default function CartLine({ line, saved = false }) {
  const dispatch = useDispatch();
  const busy = useSelector(selectCartBusy);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState((line.personalization?.lines || []).join('\n'));
  const [imgFailed, setImgFailed] = useState(false);

  const link = `/products/${line.slug || line.productId}`;
  const thumb = line.image ? optimizeCloudinaryUrl(line.image, 240) : '';
  const showImage = Boolean(thumb) && !imgFailed;

  const run = async (action) => {
    const res = await dispatch(action);
    if (res.error) toast.error(res.payload || 'Could not update your cart.');
  };

  const saveEngraving = async () => {
    const lines = draft.split('\n').map((l) => l.trim()).filter(Boolean);
    if (lines.some((l) => !ENGRAVING_ALLOWED.test(l))) return toast.error('Some characters cannot be engraved.');
    await run(setLineEngraving({ id: line.id, lines }));
    setEditing(false);
  };

  const actionLinkCls = cn(
    'min-h-[44px] inline-flex items-center gap-1.5 text-[13px] font-bold text-velvet-muted hover:text-velvet-plum underline underline-offset-4 transition-colors rounded px-0.5',
    recipes.focusRing
  );

  return (
    <div className={cn('py-5 sm:py-6 flex flex-col sm:flex-row sm:items-start justify-between gap-5 font-body', busy && 'opacity-90')}>
      <div className="flex items-start gap-4 flex-1 min-w-0">
        <Link
          to={link}
          className={cn(
            'relative w-20 h-20 sm:w-24 sm:h-24 rounded-[22px] overflow-hidden bg-velvet-lavender border-3 border-velvet-plum shrink-0 flex items-center justify-center',
            recipes.focusRing
          )}
        >
          {showImage ? (
            <img
              src={thumb}
              alt={line.title}
              loading="lazy"
              decoding="async"
              onError={() => setImgFailed(true)}
              className="w-full h-full object-cover"
            />
          ) : (
            <PawPrint className="w-8 h-8 text-velvet-purple/45" strokeWidth={1.75} aria-hidden="true" />
          )}
        </Link>

        <div className="flex-1 min-w-0 space-y-1.5">
          {line.eyebrow && (
            <p className="text-xs uppercase font-extrabold tracking-widest text-velvet-gold-ink">
              {line.eyebrow}
            </p>
          )}
          <Link to={link} className={cn('inline-block rounded', recipes.focusRing)}>
            <h4 className="font-display font-semibold text-base sm:text-lg leading-snug text-velvet-plum hover:text-velvet-purple transition-colors line-clamp-2">
              {line.title}
            </h4>
          </Link>

          {(line.color || line.size) && (
            <p className="text-xs sm:text-sm text-velvet-muted flex flex-wrap items-center gap-x-2">
              {line.color && <span className="font-bold text-velvet-ink">{line.color}</span>}
              {line.color && line.size && <span aria-hidden="true">•</span>}
              {line.size && <span>Size: {line.size}{line.sizeRange ? ` (${line.sizeRange})` : ''}</span>}
            </p>
          )}

          {line.personalization && !editing && (
            <p className="text-xs sm:text-sm text-velvet-purple font-bold">
              Engraving: “{line.personalization.text}”
              {line.personalization.fee > 0 && (
                <span className="text-velvet-muted font-normal tabular-nums"> (+{formatPrice(line.personalization.fee)})</span>
              )}
            </p>
          )}

          {editing && (
            <div className="space-y-2.5 pt-1.5 max-w-md">
              <label className="sr-only" htmlFor={`e-${line.id}`}>
                Engraving text (one line per row)
              </label>
              <textarea
                id={`e-${line.id}`}
                rows={2}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder="One line per row. Leave empty to remove."
                className={cn(
                  'w-full px-4 py-2.5 text-base rounded-[20px] border-3 border-velvet-plum bg-white text-velvet-ink placeholder:text-velvet-muted/70',
                  recipes.focusRing
                )}
              />
              <div className="flex flex-wrap gap-2">
                <Button size="sm" onClick={saveEngraving}>
                  Save
                </Button>
                <Button size="sm" variant="outline" onClick={() => setEditing(false)}>
                  Cancel
                </Button>
              </div>
            </div>
          )}

          {line.issues?.map((i) => (
            <InlineAlert key={i.code} tone="soft" role="alert" className="mt-2">
              <span>
                {i.message}
                {typeof i.available === 'number' && i.available > 0 && i.available < line.qty && (
                  <button
                    type="button"
                    onClick={() => run(setLineQuantity({ id: line.id, quantity: i.available }))}
                    className={cn(
                      'ml-2 min-h-[44px] -my-2 inline-flex items-center font-extrabold underline underline-offset-2 text-velvet-plum hover:text-velvet-purple rounded',
                      recipes.focusRing
                    )}
                  >
                    Update quantity to {i.available}
                  </button>
                )}
              </span>
            </InlineAlert>
          ))}

          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 pt-1">
            {saved ? (
              <button
                type="button"
                onClick={() => run(moveToCart(line.id))}
                className={cn(
                  'min-h-[44px] inline-flex items-center text-[13px] font-extrabold text-velvet-purple hover:text-velvet-plum underline underline-offset-4 rounded px-0.5',
                  recipes.focusRing
                )}
              >
                Move to cart
              </button>
            ) : (
              <button type="button" onClick={() => run(saveForLater(line.id))} className={actionLinkCls}>
                Save for later
              </button>
            )}
            <span aria-hidden="true" className="text-velvet-muted/50 text-xs">
              |
            </span>
            <button type="button" onClick={() => run(removeLine(line.id))} className={actionLinkCls}>
              Remove
            </button>
            {!saved && line.personalization && !editing && (
              <>
                <span aria-hidden="true" className="text-velvet-muted/50 text-xs">
                  |
                </span>
                <button type="button" onClick={() => setEditing(true)} className={actionLinkCls}>
                  <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Edit engraving</span>
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {!saved && (
        <div className="flex sm:flex-col items-center sm:items-end justify-between gap-3 w-full sm:w-auto shrink-0">
          <Stepper
            value={line.qty}
            min={1}
            max={Math.max(1, line.available || 99)}
            onChange={(q) => run(setLineQuantity({ id: line.id, quantity: q }))}
          />
          <div className="text-right min-w-[96px]">
            <p className="font-display font-bold text-xl leading-tight text-velvet-plum tabular-nums">
              {formatPrice(line.lineTotal)}
            </p>
            <p className="text-xs text-velvet-muted tabular-nums mt-0.5">
              {formatPrice(line.unitPrice)} each
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
