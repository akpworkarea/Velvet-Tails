// Newsletter signup band. Logged in: account email (locked), one click. Guest: email + confirmation link.
// Props: { className = '' }.
import React, { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { Mail, CheckCircle2 } from 'lucide-react';
import { postNewsletter, requestUnsubscribeLink } from '@/services/catalogApi.js';
import { errMsg } from '@/services/api.js';
import useMyNewsletter from '@/hooks/useMyNewsletter';
import { FEATURES } from '@/config/storeRules';
import { recipes } from '@/theme/recipes';
import { cn } from '@/utils/cn';
import StickerCard from './StickerCard';
import Button from './Button';

const inputCls = cn(
  'w-full md:flex-1 min-w-0 min-h-[48px] px-4 py-3 rounded-full text-sm text-velvet-ink bg-white border-3 border-velvet-plum placeholder:text-velvet-muted',
  recipes.focusRing
);
const linkCls = cn('underline underline-offset-4 font-bold text-velvet-purple rounded', recipes.focusRing);

const Notice = ({ children }) => (
  <div role="status" className="p-3.5 px-5 rounded-2xl border-3 border-velvet-plum bg-white text-xs font-bold text-emerald-800 flex items-start gap-2">
    <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
    <span>{children}</span>
  </div>
);

const ErrorLine = ({ children }) =>
  children ? <p role="alert" className="text-xs font-bold text-red-700 px-2">{children}</p> : null;

function GuestForm({ source }) {
  const [email, setEmail] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [mode, setMode] = useState('subscribe'); // or 'unsubscribe'
  const [result, setResult] = useState('');
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const leaving = mode === 'unsubscribe';

  const send = async () => {
    setLoading(true);
    setError('');
    setNote('');
    try {
      if (leaving) {
        await requestUnsubscribeLink(email);
        setResult('link_sent');
      } else {
        const data = await postNewsletter(email, source);
        if (result === 'check_inbox') {
          setNote(data.resent ? 'Sent again.' : 'Please wait a minute before resending.');
        }
        setResult(data.status);
      }
    } catch (err) {
      setError(errMsg(err, 'Something went wrong. Please try again.'));
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (email.trim() && !honeypot) send();
  };

  const reset = (nextMode = 'subscribe') => {
    setMode(nextMode);
    setResult('');
    setError('');
    setNote('');
  };

  if (result) {
    return (
      <div className="space-y-2">
        <Notice>
          {result === 'check_inbox' && `Check your inbox. We sent a confirmation link to ${email.trim()}.`}
          {result === 'already_subscribed' && 'This email is already subscribed.'}
          {result === 'link_sent' && 'If that email is subscribed, we sent it an unsubscribe link.'}
        </Notice>
        <ErrorLine>{error}</ErrorLine>
        <p className="text-xs px-2 flex flex-wrap gap-x-4 gap-y-1">
          {result === 'check_inbox' && (
            <button type="button" className={linkCls} onClick={send} disabled={loading}>
              {loading ? 'Sending...' : 'Resend'}
            </button>
          )}
          <button type="button" className={linkCls} onClick={() => reset()}>
            {result === 'link_sent' ? 'Back' : 'Use a different email'}
          </button>
          {note && <span role="status">{note}</span>}
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <form onSubmit={handleSubmit} className="flex flex-col md:flex-row gap-3">
        <input type="text" name="website" value={honeypot} onChange={(e) => setHoneypot(e.target.value)} className="hidden" tabIndex={-1} autoComplete="off" />
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          aria-label="Email address"
          placeholder="Enter your email address..."
          className={inputCls}
        />
        <Button type="submit" disabled={loading} size="lg" className="w-full md:w-auto shrink-0">
          {leaving ? (loading ? 'Sending...' : 'Send link') : loading ? 'Subscribing...' : 'Subscribe'}
        </Button>
      </form>
      <ErrorLine>{error}</ErrorLine>
      <p className="text-xs px-2">
        <button type="button" className={linkCls} onClick={() => reset(leaving ? 'subscribe' : 'unsubscribe')}>
          {leaving ? 'Back to subscribe' : 'Unsubscribe'}
        </button>
      </p>
    </div>
  );
}

function MemberBox({ source }) {
  const { email, status, busy, error, subscribe, unsubscribe } = useMyNewsletter();

  if (!status) return <p className="text-sm font-bold text-velvet-plum" role="status">Loading...</p>;

  if (status === 'subscribed') {
    return (
      <div className="space-y-2">
        <Notice>You’re subscribed ✓ ({email})</Notice>
        <ErrorLine>{error}</ErrorLine>
        <p className="text-xs px-2">
          <button type="button" className={linkCls} onClick={unsubscribe} disabled={busy}>
            {busy ? 'Updating...' : 'Unsubscribe'}
          </button>
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <form onSubmit={(e) => { e.preventDefault(); subscribe(source); }} className="flex flex-col md:flex-row gap-3">
        <input type="email" value={email} readOnly aria-label="Your account email" className={cn(inputCls, 'bg-velvet-page')} />
        <Button type="submit" disabled={busy} size="lg" className="w-full md:w-auto shrink-0">
          {busy ? 'Subscribing...' : 'Subscribe'}
        </Button>
      </form>
      <ErrorLine>{error}</ErrorLine>
    </div>
  );
}

export default function NewsletterStrip({ className = '' }) {
  const user = useSelector((s) => s.auth.user);
  const { pathname } = useLocation();
  if (!FEATURES.newsletter) return null;

  const source = (pathname === '/' ? 'home' : pathname.slice(1)).slice(0, 40);

  return (
    <section className={cn(recipes.container, 'my-8 md:my-10 font-body', className)}>
      <StickerCard fill="lavenderDeep" shadow="lg" className="p-6 sm:p-10">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-start sm:items-center gap-4 text-left w-full md:w-auto">
            <div className="w-12 h-12 rounded-2xl bg-velvet-golden border-3 border-velvet-plum text-velvet-plum flex items-center justify-center shrink-0 shadow-sticker-sm">
              <Mail className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <h3 className="text-xl sm:text-2xl font-display font-semibold text-velvet-plum">
                Join the Velvet Tails Family
              </h3>
              <p className="text-sm text-velvet-ink/85 leading-relaxed max-w-xl">
                Subscribe for early access to new drops, care tips &amp; fitting events.
              </p>
            </div>
          </div>

          <div className="w-full md:w-[440px] md:max-w-full">
            {user ? <MemberBox key={user.email} source={source} /> : <GuestForm source={source} />}
          </div>
        </div>
      </StickerCard>
    </section>
  );
}
