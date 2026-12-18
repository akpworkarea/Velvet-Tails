// Newsletter signup band inside a deep-lavender sticker card; props: { className = '' }.
import React, { useState } from 'react';
import { Mail, CheckCircle2, AlertCircle } from 'lucide-react';
import { postNewsletter } from '@/services/catalogApi.js';
import { errMsg } from '@/services/api.js';
import { recipes } from '@/theme/recipes';
import { cn } from '@/utils/cn';
import StickerCard from './StickerCard';
import Button from './Button';

export default function NewsletterStrip({ className = '' }) {
  const [email, setEmail] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim() || honeypot) return;

    setLoading(true);
    setStatus(null);

    try {
      await postNewsletter(email, 'storefront');
      setStatus({ type: 'success', message: 'Welcome to The Velvet Tails family!' });
      setEmail('');
    } catch (err) {
      setStatus({
        type: 'error',
        message: errMsg(err, 'Subscription failed. Please try again.'),
      });
    } finally {
      setLoading(false);
    }
  };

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

          <div className="w-full md:w-auto">
            {status ? (
              <div
                role="status"
                className={cn(
                  'p-3.5 px-5 rounded-2xl border-3 border-velvet-plum text-xs font-bold flex items-center gap-2 bg-white',
                  status.type === 'success' ? 'text-emerald-800' : 'text-red-700'
                )}
              >
                {status.type === 'success' ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                ) : (
                  <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
                )}
                <span>{status.message}</span>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="flex flex-col md:flex-row gap-3 w-full md:w-[440px] md:max-w-full">
                <input
                  type="text"
                  name="website"
                  value={honeypot}
                  onChange={(e) => setHoneypot(e.target.value)}
                  className="hidden"
                  tabIndex={-1}
                  autoComplete="off"
                />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  aria-label="Email address"
                  placeholder="Enter your email address..."
                  className={cn(
                    'w-full md:flex-1 min-w-0 min-h-[48px] px-4 py-3 rounded-full text-sm text-velvet-ink bg-white border-3 border-velvet-plum placeholder:text-velvet-muted',
                    recipes.focusRing
                  )}
                />
                <Button
                  type="submit"
                  disabled={loading}
                  size="lg"
                  className="w-full md:w-auto shrink-0"
                >
                  {loading ? 'Subscribing...' : 'Subscribe'}
                </Button>
              </form>
            )}
          </div>
        </div>
      </StickerCard>
    </section>
  );
}
