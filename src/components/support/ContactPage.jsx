// POST /api/contact (honeypot `website` always empty; login optional) – guide §6.10
import React, { useState } from 'react';
import { useSelector } from 'react-redux';
import { Check, ChevronDown, Mail } from 'lucide-react';
import { postContact } from '@/services/catalogApi';
import { errMsg } from '@/services/api';
import usePageTitle from '@/hooks/usePageTitle';
import { cn } from '@/utils/cn';
import { recipes } from '@/theme/recipes';
import FormField from '@/components/store/ui/FormField';
import StickerCard from '@/components/store/ui/StickerCard';
import Button from '@/components/store/ui/Button';
import InlineAlert from '@/components/store/ui/InlineAlert';
import Container from '@/components/store/sections/Container';

const TOPICS = [
  ['order', 'My order'],
  ['shipping', 'Shipping & delivery'],
  ['returns', 'Returns & refunds'],
  ['product', 'A product'],
  ['sizing', 'Sizing help'],
  ['other', 'Something else'],
];

export default function ContactPage() {
  usePageTitle('Contact us');
  const user = useSelector((s) => s.auth.user);
  const [f, setF] = useState({
    name: user?.name || '',
    email: user?.email || '',
    topic: 'other',
    orderNumber: '',
    phone: '',
    message: '',
  });
  const [errors, setErrors] = useState({});
  const [state, setState] = useState({ busy: false, error: '', ref: '' });
  const set = (e) => setF((p) => ({ ...p, [e.target.name]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    const v = {};
    if (f.name.trim().length < 2) v.name = 'Please enter your name';
    if (!/^\S+@\S+\.\S+$/.test(f.email)) v.email = 'Enter a valid email address';
    if (f.message.trim().length < 10) v.message = 'Please write at least 10 characters';
    if (f.phone && !/^[6-9]\d{9}$/.test(f.phone.replace(/\D/g, '').slice(-10))) {
      v.phone = 'Enter a valid 10-digit mobile number';
    }
    setErrors(v);
    if (Object.keys(v).length) return;
    setState({ busy: true, error: '', ref: '' });
    try {
      const body = {
        ...f,
        name: f.name.trim(),
        email: f.email.trim().toLowerCase(),
        message: f.message.trim(),
        phone: f.phone ? f.phone.replace(/\D/g, '').slice(-10) : undefined,
        orderNumber: f.orderNumber.trim() || undefined,
      };
      const { data } = await postContact(body);
      setState({ busy: false, error: '', ref: data.reference });
    } catch (err) {
      setState({ busy: false, error: errMsg(err), ref: '' });
    }
  };

  return (
    <div className="py-8 md:py-12 font-body text-velvet-ink text-base leading-[1.6]">
      <Container className="max-w-3xl space-y-8">
        <div className="text-center space-y-3">
          <p className={recipes.eyebrow}>We’re here to help</p>
          <h1 className="font-display font-semibold text-velvet-plum leading-[1.08] text-[32px] md:text-[40px] lg:text-[48px]">
            Get in{' '}
            <span className="inline-block bg-velvet-golden text-velvet-plum px-3 py-0.5 rounded-2xl border-2 border-velvet-plum -rotate-2">
              touch
            </span>
          </h1>
          <p className="text-sm sm:text-base text-velvet-muted max-w-lg mx-auto">
            Questions about an order, sizing or a product? Send us a note and we’ll reply by email.
          </p>
        </div>

        {state.ref ? (
          <StickerCard
            fill="white"
            role="status"
            className="rounded-card md:rounded-[36px] shadow-sticker-sm md:shadow-sticker lg:shadow-sticker-lg px-[18px] py-9 sm:px-7 sm:py-10 md:p-10 text-center space-y-4"
          >
            <span
              aria-hidden="true"
              className="mx-auto w-[72px] h-[72px] rounded-full bg-velvet-golden border-3 border-velvet-plum text-velvet-plum flex items-center justify-center"
            >
              <Check className="w-8 h-8" strokeWidth={2.75} />
            </span>
            <h2 className="font-display font-semibold text-2xl sm:text-3xl text-velvet-plum">
              Message received
            </h2>
            <p className="text-sm sm:text-base text-velvet-muted max-w-md mx-auto">
              Your reference is <span className="font-extrabold text-velvet-plum">{state.ref}</span>. Keep it handy if you need to follow up.
            </p>
          </StickerCard>
        ) : (
          <StickerCard
            as="form"
            onSubmit={submit}
            noValidate
            fill="white"
            className="rounded-card md:rounded-[36px] shadow-sticker-sm md:shadow-sticker lg:shadow-sticker-lg px-[18px] py-6 sm:px-7 sm:py-8 md:p-10 space-y-5"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormField
                label="Your name"
                required
                name="name"
                autoComplete="name"
                value={f.name}
                onChange={set}
                error={errors.name}
              />
              <FormField
                label="Email"
                required
                type="email"
                name="email"
                autoComplete="email"
                value={f.email}
                onChange={set}
                error={errors.email}
                icon={Mail}
              />

              <div>
                <label
                  htmlFor="topic"
                  className="block font-body text-xs font-extrabold uppercase tracking-[0.1em] text-velvet-plum mb-1.5"
                >
                  Topic
                </label>
                <div className="relative">
                  <select
                    id="topic"
                    name="topic"
                    value={f.topic}
                    onChange={set}
                    className={cn(
                      'w-full h-[54px] pl-5 pr-11 rounded-full border-3 border-velvet-plum bg-white font-body text-base text-velvet-ink appearance-none cursor-pointer',
                      recipes.focusRing
                    )}
                  >
                    {TOPICS.map(([v, l]) => (
                      <option key={v} value={v}>
                        {l}
                      </option>
                    ))}
                  </select>
                  <ChevronDown
                    aria-hidden="true"
                    className="w-5 h-5 text-velvet-plum absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none"
                  />
                </div>
              </div>

              <FormField
                label="Order number (optional)"
                name="orderNumber"
                maxLength={30}
                value={f.orderNumber}
                onChange={set}
                placeholder="VT-2026-A5155B"
              />
              <FormField
                className="sm:col-span-2"
                label="Phone (optional)"
                type="tel"
                name="phone"
                inputMode="numeric"
                value={f.phone}
                onChange={set}
                error={errors.phone}
              />
            </div>

            <div>
              <label
                htmlFor="message"
                className="block font-body text-xs font-extrabold uppercase tracking-[0.1em] text-velvet-plum mb-1.5"
              >
                Message{' '}
                <span className="text-velvet-purple" aria-hidden="true">
                  *
                </span>
              </label>
              <textarea
                id="message"
                name="message"
                rows={6}
                maxLength={3000}
                value={f.message}
                onChange={set}
                aria-invalid={errors.message ? 'true' : undefined}
                aria-describedby={errors.message ? 'message-error' : undefined}
                className={cn(
                  'w-full min-h-[160px] rounded-[28px] border-3 border-velvet-plum px-5 py-3.5 font-body text-base text-velvet-ink placeholder:text-velvet-muted/70 transition-colors duration-fast',
                  recipes.focusRing,
                  errors.message ? 'bg-velvet-lavender border-dashed' : 'bg-white border-solid'
                )}
              />
              <div className="flex items-start justify-between gap-3 mt-1.5">
                {errors.message ? (
                  <p
                    id="message-error"
                    role="alert"
                    className="flex items-center gap-2 text-[13px] font-bold text-velvet-plum"
                  >
                    <span
                      aria-hidden="true"
                      className="w-5 h-5 rounded-full bg-velvet-golden border-2 border-velvet-plum text-velvet-plum text-xs font-extrabold inline-flex items-center justify-center shrink-0"
                    >
                      !
                    </span>
                    <span>{errors.message}</span>
                  </p>
                ) : (
                  <span />
                )}
                <span className="text-xs font-semibold text-velvet-muted shrink-0">
                  {f.message.length}/3000
                </span>
              </div>
            </div>

            {/* honeypot – must stay empty */}
            <input
              type="text"
              name="website"
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"
              className="hidden"
              defaultValue=""
            />

            {state.error && <InlineAlert tone="error">{state.error}</InlineAlert>}

            <Button
              type="submit"
              variant="primary"
              disabled={state.busy}
              className="w-full sm:w-auto min-h-[56px] px-8 disabled:shadow-none"
            >
              {state.busy ? 'Sending…' : 'Send message'}
            </Button>
          </StickerCard>
        )}
      </Container>
    </div>
  );
}
