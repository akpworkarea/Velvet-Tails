// Promo code – validated by the server against the real cart (POST /api/cart/promo). Never computed client-side.
import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Check, AlertCircle } from 'lucide-react';
import { applyPromo, removePromo, selectCartBusy } from '@/features/cartSlice';

export default function PromoBox({ promo }) {
  const dispatch = useDispatch();
  const busy = useSelector(selectCartBusy);
  const [code, setCode] = useState('');
  const [error, setError] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    if (!code.trim()) return;
    setError('');
    const res = await dispatch(applyPromo(code.trim()));
    if (applyPromo.rejected.match(res)) setError(res.payload || 'Could not apply that code.');
    else setCode('');
  };

  return (
    <div className="space-y-3">
      <form onSubmit={submit} className="flex gap-2 max-w-sm">
        <label htmlFor="promo" className="sr-only">Promo code</label>
        <input
          id="promo"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="Enter code"
          autoCapitalize="characters"
          autoComplete="off"
          className="flex-1 min-w-0 px-4 py-2.5 rounded-xl border border-velvet-line text-base sm:text-xs uppercase font-medium bg-velvet-cream/40 focus:outline-none focus:border-velvet-purple"
        />
        <button type="submit" disabled={busy || !code.trim()} className="px-5 py-2.5 rounded-xl bg-velvet-purple hover:bg-velvet-purple-dark text-white text-xs font-bold uppercase tracking-wider disabled:opacity-50">Apply</button>
      </form>
      {error && <p role="alert" className="text-[11px] text-red-600 flex items-center gap-1.5"><AlertCircle className="w-3.5 h-3.5" />{error}</p>}
      {promo && (
        <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-medium ${promo.applied ? 'bg-emerald-50 text-emerald-800 border-emerald-200' : promo.pending ? 'bg-velvet-lavender text-velvet-purple border-velvet-line' : 'bg-amber-50 text-amber-900 border-amber-200'}`}>
          {promo.applied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <AlertCircle className="w-3.5 h-3.5" />}
          <span>{promo.message || promo.code}</span>
          <button type="button" onClick={() => dispatch(removePromo())} className="ml-1 underline text-[11px]">Remove</button>
        </div>
      )}
    </div>
  );
}
