// Newsletter on/off card on the profile page (account email only).
import React from 'react';
import useMyNewsletter from '@/hooks/useMyNewsletter';
import { FEATURES } from '@/config/storeRules';
import StickerCard from '@/components/store/ui/StickerCard';
import Button from '@/components/store/ui/Button';
import InlineAlert from '@/components/store/ui/InlineAlert';

export default function NewsletterPreference() {
  const { email, status, busy, error, subscribe, unsubscribe } = useMyNewsletter(FEATURES.newsletter);
  if (!FEATURES.newsletter || !status) return null;
  const on = status === 'subscribed';

  return (
    <StickerCard fill="white" shadow="md" className="p-5 md:p-7 space-y-3">
      <h3 className="font-display font-semibold text-[22px] text-velvet-plum">Newsletter</h3>
      <p className="text-sm text-velvet-muted">
        {on ? `You’re subscribed with ${email}.` : `You’re not subscribed. We would send it to ${email}.`}
      </p>
      {error && <InlineAlert tone="error" role="alert">{error}</InlineAlert>}
      <Button type="button" onClick={() => (on ? unsubscribe() : subscribe('account'))} disabled={busy} className="w-full md:w-auto min-h-[52px] px-7">
        {busy ? 'Updating…' : on ? 'Unsubscribe' : 'Subscribe'}
      </Button>
    </StickerCard>
  );
}
