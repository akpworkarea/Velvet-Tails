// Back-in-stock waitlist signup sticker card with 409 in-stock handling; props: { product, variant, onInStock }.
import React, { useState } from 'react';
import { useSelector } from 'react-redux';
import { Bell, Check } from 'lucide-react';
import { joinWaitlist } from '@/services/catalogApi';
import { errMsg } from '@/services/api';
import StickerCard from '../ui/StickerCard';
import Button from '../ui/Button';
import InlineAlert from '../ui/InlineAlert';
import { cn } from '@/utils/cn';
import { recipes } from '@/theme/recipes';

export default function NotifyMe({ product, variant, onInStock }) {
  const authed = useSelector((s) => s.auth.isAuthenticated);
  const [email, setEmail] = useState('');
  const [state, setState] = useState({ status: 'idle', message: '' });

  const submit = async (e) => {
    e.preventDefault();
    setState({ status: 'busy', message: '' });
    try {
      const body = { productId: product._id };
      if (variant?.id) body.variantId = variant.id;
      if (!authed) body.email = email.trim().toLowerCase();
      const { data } = await joinWaitlist(body);
      setState({
        status: 'done',
        message: data.alreadyOnList
          ? 'You’re already on the list for this item.'
          : 'You’re on the list. We’ll email you the moment it’s back.',
      });
    } catch (err) {
      if (err.response?.status === 409 && err.response.data?.inStock) {
        setState({ status: 'idle', message: '' });
        onInStock?.();
        return;
      }
      setState({ status: 'error', message: errMsg(err) });
    }
  };

  if (state.status === 'done') {
    return (
      <StickerCard
        fill="lavenderDeep"
        shadow="sm"
        role="status"
        className="flex items-start gap-3 p-4 text-sm font-bold text-velvet-plum"
      >
        <span
          aria-hidden="true"
          className="w-7 h-7 rounded-full border-2 border-velvet-plum bg-white text-velvet-purple flex items-center justify-center shrink-0 mt-0.5"
        >
          <Check className="w-4 h-4" strokeWidth={3} />
        </span>
        <span className="leading-snug">{state.message}</span>
      </StickerCard>
    );
  }

  return (
    <StickerCard as="form" onSubmit={submit} fill="white" shadow="sm" className="p-4 sm:p-5 space-y-3.5">
      <p className="flex items-center gap-2.5 font-display font-bold text-base text-velvet-plum">
        <span
          aria-hidden="true"
          className="w-9 h-9 rounded-full border-2 border-velvet-plum bg-velvet-golden text-velvet-plum flex items-center justify-center shrink-0"
        >
          <Bell className="w-4 h-4" />
        </span>
        <span>Sold out – notify me</span>
      </p>

      {!authed && (
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="your@email.com"
          autoComplete="email"
          aria-label="Email address"
          className={cn(
            'w-full h-[52px] px-4 text-base rounded-full border-3 border-velvet-plum bg-white text-velvet-ink placeholder:text-velvet-muted',
            recipes.focusRing
          )}
        />
      )}

      <Button type="submit" variant="primary" size="lg" disabled={state.status === 'busy'} className="w-full">
        {state.status === 'busy' ? 'Adding…' : 'Notify me when available'}
      </Button>

      <InlineAlert tone="error">{state.message}</InlineAlert>
    </StickerCard>
  );
}
