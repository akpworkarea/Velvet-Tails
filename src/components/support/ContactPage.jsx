// POST /api/contact (honeypot `website` always empty; login optional) – guide §6.10
import React, { useState } from 'react';
import { useSelector } from 'react-redux';
import { Mail, CheckCircle2 } from 'lucide-react';
import { postContact } from '@/services/catalogApi';
import { errMsg } from '@/services/api';
import usePageTitle from '@/hooks/usePageTitle';
import FormField from '@/components/store/ui/FormField';
import Container from '@/components/store/sections/Container';

const TOPICS = [['order', 'My order'], ['shipping', 'Shipping & delivery'], ['returns', 'Returns & refunds'], ['product', 'A product'], ['sizing', 'Sizing help'], ['other', 'Something else']];

export default function ContactPage() {
  usePageTitle('Contact us');
  const user = useSelector((s) => s.auth.user);
  const [f, setF] = useState({ name: user?.name || '', email: user?.email || '', topic: 'other', orderNumber: '', phone: '', message: '' });
  const [errors, setErrors] = useState({});
  const [state, setState] = useState({ busy: false, error: '', ref: '' });
  const set = (e) => setF((p) => ({ ...p, [e.target.name]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    const v = {};
    if (f.name.trim().length < 2) v.name = 'Please enter your name';
    if (!/^\S+@\S+\.\S+$/.test(f.email)) v.email = 'Enter a valid email address';
    if (f.message.trim().length < 10) v.message = 'Please write at least 10 characters';
    if (f.phone && !/^[6-9]\d{9}$/.test(f.phone.replace(/\D/g, '').slice(-10))) v.phone = 'Enter a valid 10-digit mobile number';
    setErrors(v);
    if (Object.keys(v).length) return;
    setState({ busy: true, error: '', ref: '' });
    try {
      const body = { ...f, name: f.name.trim(), email: f.email.trim().toLowerCase(), message: f.message.trim(), phone: f.phone ? f.phone.replace(/\D/g, '').slice(-10) : undefined, orderNumber: f.orderNumber.trim() || undefined };
      const { data } = await postContact(body);
      setState({ busy: false, error: '', ref: data.reference });
    } catch (err) { setState({ busy: false, error: errMsg(err), ref: '' }); }
  };

  return (
    <div className="py-10 font-body text-velvet-ink">
      <Container className="max-w-3xl space-y-8">
        <div className="text-center space-y-2">
          <p className="text-[10px] font-bold uppercase tracking-widest text-velvet-golden-dark">We’re here to help</p>
          <h1 className="font-display text-3xl sm:text-4xl">Get in <span className="font-accent italic text-velvet-purple">touch</span></h1>
          <p className="text-sm text-velvet-muted">Questions about an order, sizing or a product? Send us a note and we’ll reply by email.</p>
        </div>

        {state.ref ? (
          <div role="status" className="bg-white border border-velvet-line rounded-3xl shadow-card p-10 text-center space-y-3">
            <CheckCircle2 className="w-10 h-10 mx-auto text-emerald-600" />
            <h2 className="font-display text-2xl">Message received</h2>
            <p className="text-sm text-velvet-muted">Your reference is <span className="font-bold text-velvet-ink">{state.ref}</span>. Keep it handy if you need to follow up.</p>
          </div>
        ) : (
          <form onSubmit={submit} noValidate className="bg-white border border-velvet-line rounded-3xl shadow-card p-6 sm:p-10 space-y-5">
            <div className="grid sm:grid-cols-2 gap-4">
              <FormField label="Your name" required name="name" autoComplete="name" value={f.name} onChange={set} error={errors.name} />
              <FormField label="Email" required type="email" name="email" autoComplete="email" value={f.email} onChange={set} error={errors.email} icon={Mail} />
              <div>
                <label htmlFor="topic" className="block text-xs font-semibold mb-1.5">Topic</label>
                <select id="topic" name="topic" value={f.topic} onChange={set} className="w-full px-3.5 py-3 sm:py-2.5 text-base sm:text-sm bg-white border border-velvet-line rounded-lg focus:outline-none focus:border-velvet-purple">{TOPICS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
              </div>
              <FormField label="Order number (optional)" name="orderNumber" maxLength={30} value={f.orderNumber} onChange={set} placeholder="VT-2026-A5155B" />
              <FormField className="sm:col-span-2" label="Phone (optional)" type="tel" name="phone" inputMode="numeric" value={f.phone} onChange={set} error={errors.phone} />
            </div>
            <div>
              <label htmlFor="message" className="block text-xs font-semibold mb-1.5">Message <span className="text-velvet-purple">*</span></label>
              <textarea id="message" name="message" rows={6} maxLength={3000} value={f.message} onChange={set} aria-invalid={!!errors.message} className="w-full px-3.5 py-3 text-base sm:text-sm bg-white border border-velvet-line rounded-lg focus:outline-none focus:border-velvet-purple focus:ring-2 focus:ring-velvet-purple/20" />
              <div className="flex justify-between text-[11px] mt-1"><span className="text-red-600">{errors.message}</span><span className="text-velvet-muted">{f.message.length}/3000</span></div>
            </div>
            {/* honeypot – must stay empty */}
            <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" defaultValue="" />
            {state.error && <p role="alert" className="text-xs text-red-600">{state.error}</p>}
            <button type="submit" disabled={state.busy} className="px-8 py-3.5 rounded-lg bg-velvet-purple hover:bg-velvet-purple-dark text-white text-xs font-bold uppercase tracking-wider shadow-md disabled:opacity-50">{state.busy ? 'Sending…' : 'Send message'}</button>
          </form>
        )}
      </Container>
    </div>
  );
}
