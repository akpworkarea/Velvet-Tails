// Promo code – validated by the server against the real cart (POST /api/cart/promo). Never computed client-side.
import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { applyPromo, removePromo, selectCartBusy } from '@/features/cartSlice';
import { cn } from '@/utils/cn';
import { recipes } from '@/theme/recipes';
import Button from '../ui/Button';
import InlineAlert from '../ui/InlineAlert';
import PromoChip from '../ui/PromoChip';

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
    <div className="space-y-3 w-full">
      <form onSubmit={submit} className="flex flex-col sm:flex-row gap-2.5 w-full lg:max-w-[420px]">
        <label htmlFor="promo" className="sr-only">
          Promo code
        </label>
        <input
          id="promo"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="Enter code"
          autoCapitalize="characters"
          autoComplete="off"
          className={cn(
            'w-full sm:flex-1 min-w-0 h-[52px] px-5 rounded-full border-3 border-velvet-plum bg-white text-base uppercase font-bold text-velvet-ink placeholder:text-velvet-muted/70',
            recipes.focusRing
          )}
        />
        <Button
          type="submit"
          disabled={busy || !code.trim()}
          className="w-full sm:w-auto min-h-[52px] px-7 shrink-0"
        >
          Apply
        </Button>
      </form>

      {error && <InlineAlert tone="error">{error}</InlineAlert>}

      {promo && <PromoChip promo={promo} onRemove={() => dispatch(removePromo())} />}
    </div>
  );
}
