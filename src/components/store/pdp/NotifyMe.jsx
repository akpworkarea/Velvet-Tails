// "Notify me when back in stock" (POST /api/waitlist) – guide §6.12
import React, { useState } from 'react';
import { useSelector } from 'react-redux';
import { Bell, Check } from 'lucide-react';
import { joinWaitlist } from '@/services/catalogApi';
import { errMsg } from '@/services/api';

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
      setState({ status: 'done', message: data.alreadyOnList ? 'You’re already on the list for this item.' : 'You’re on the list. We’ll email you the moment it’s back.' });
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
      <div role="status" className="flex items-start gap-2.5 p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900">
        <Check className="w-4 h-4 mt-0.5 shrink-0" /> {state.message}
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="rounded-2xl border border-velvet-line bg-white p-4 space-y-3">
      <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-velvet-ink">
        <Bell className="w-4 h-4 text-velvet-purple" /> Sold out – notify me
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
          className="w-full px-3.5 py-3 sm:py-2.5 text-base sm:text-sm rounded-lg border border-velvet-line focus:outline-none focus:border-velvet-purple focus:ring-2 focus:ring-velvet-purple/20"
        />
      )}
      <button type="submit" disabled={state.status === 'busy'} className="w-full py-3.5 rounded-lg bg-velvet-purple hover:bg-velvet-purple-dark text-white text-xs font-bold uppercase tracking-wider disabled:opacity-50">
        {state.status === 'busy' ? 'Adding…' : 'Notify me when available'}
      </button>
      {state.message && <p role="alert" className="text-[11px] text-red-600">{state.message}</p>}
    </form>
  );
}
