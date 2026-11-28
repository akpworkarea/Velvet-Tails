// One cart line – works for server lines and guest lines (same shape, guide §4.7)
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { AlertCircle, Pencil } from 'lucide-react';
import { setLineQuantity, removeLine, saveForLater, moveToCart, setLineEngraving, selectCartBusy } from '@/features/cartSlice';
import { formatPrice } from '@/utils/formatters';
import { ENGRAVING_ALLOWED } from '@/utils/guestStore';
import { toast } from '@/utils/toast';
import Stepper from '../ui/Stepper';

export default function CartLine({ line, saved = false }) {
  const dispatch = useDispatch();
  const busy = useSelector(selectCartBusy);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState((line.personalization?.lines || []).join('\n'));

  const link = `/products/${line.slug || line.productId}`;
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

  return (
    <div className={`py-6 flex flex-col sm:flex-row sm:items-start justify-between gap-5 ${busy ? 'opacity-90' : ''}`}>
      <div className="flex items-start gap-4 flex-1 min-w-0">
        <Link to={link} className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-2xl overflow-hidden bg-velvet-cream border border-velvet-line shrink-0 block">
          <img src={line.image || '/logo/215344079_padded_logo.png'} alt={line.title} className="w-full h-full object-cover" />
        </Link>

        <div className="flex-1 min-w-0 space-y-1">
          {line.eyebrow && <p className="text-[9px] uppercase font-bold tracking-widest text-velvet-golden-dark">{line.eyebrow}</p>}
          <Link to={link}><h4 className="font-display font-bold text-sm sm:text-base hover:text-velvet-purple transition-colors line-clamp-2">{line.title}</h4></Link>
          {(line.color || line.size) && (
            <p className="text-xs text-velvet-muted flex flex-wrap items-center gap-x-2">
              {line.color && <span className="font-medium text-velvet-ink">{line.color}</span>}
              {line.color && line.size && <span>•</span>}
              {line.size && <span>Size: {line.size}{line.sizeRange ? ` (${line.sizeRange})` : ''}</span>}
            </p>
          )}
          {line.personalization && !editing && (
            <p className="text-xs text-velvet-purple font-medium">Engraving: “{line.personalization.text}”{line.personalization.fee > 0 && <span className="text-velvet-muted font-normal"> (+{formatPrice(line.personalization.fee)})</span>}</p>
          )}
          {editing && (
            <div className="space-y-2 pt-1">
              <label className="sr-only" htmlFor={`e-${line.id}`}>Engraving text (one line per row)</label>
              <textarea id={`e-${line.id}`} rows={2} value={draft} onChange={(e) => setDraft(e.target.value)} className="w-full px-3 py-2 text-base sm:text-xs rounded-lg border border-velvet-line focus:outline-none focus:border-velvet-purple" placeholder="One line per row. Leave empty to remove." />
              <div className="flex gap-2"><button type="button" onClick={saveEngraving} className="px-3 py-1.5 rounded-lg bg-velvet-purple text-white text-[11px] font-bold uppercase">Save</button><button type="button" onClick={() => setEditing(false)} className="px-3 py-1.5 text-[11px] text-velvet-muted">Cancel</button></div>
            </div>
          )}

          {line.issues?.map((i) => (
            <div key={i.code} role="alert" className="flex items-start gap-2 p-2.5 rounded-lg bg-amber-50 border border-amber-200 text-[11px] text-amber-900">
              <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
              <span>{i.message}{typeof i.available === 'number' && i.available > 0 && i.available < line.qty && (
                <button type="button" onClick={() => run(setLineQuantity({ id: line.id, quantity: i.available }))} className="ml-2 font-bold underline">Update quantity to {i.available}</button>
              )}</span>
            </div>
          ))}

          <div className="flex flex-wrap items-center gap-3 pt-2 text-[11px]">
            {saved ? (
              <button type="button" onClick={() => run(moveToCart(line.id))} className="font-semibold text-velvet-purple hover:underline">Move to cart</button>
            ) : (
              <button type="button" onClick={() => run(saveForLater(line.id))} className="text-velvet-muted hover:text-velvet-purple underline">Save for later</button>
            )}
            <span className="text-velvet-line">|</span>
            <button type="button" onClick={() => run(removeLine(line.id))} className="text-velvet-muted hover:text-red-600 underline">Remove</button>
            {!saved && line.personalization && !editing && (<><span className="text-velvet-line">|</span><button type="button" onClick={() => setEditing(true)} className="inline-flex items-center gap-1 text-velvet-muted hover:text-velvet-purple underline"><Pencil className="w-3 h-3" />Edit engraving</button></>)}
          </div>
        </div>
      </div>

      {!saved && (
        <div className="flex sm:flex-col items-center sm:items-end justify-between gap-3 w-full sm:w-auto">
          <Stepper value={line.qty} min={1} max={Math.max(1, line.available || 99)} onChange={(q) => run(setLineQuantity({ id: line.id, quantity: q }))} />
          <div className="text-right min-w-[90px]">
            <p className="font-display font-bold text-base">{formatPrice(line.lineTotal)}</p>
            <p className="text-[10px] text-velvet-muted">{formatPrice(line.unitPrice)} each</p>
          </div>
        </div>
      )}
    </div>
  );
}
