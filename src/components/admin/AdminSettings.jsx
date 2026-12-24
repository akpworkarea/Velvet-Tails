// Store settings – GET/PUT /api/admin/settings. Bind money inputs to the …Rupees strings (guide §9.12).
import React, { useEffect, useState } from 'react';
import api, { errMsg } from '@/services/api';
import usePageTitle from '@/hooks/usePageTitle';
import { toast } from '@/utils/toast';
import { PageHeader, Btn, Alert, Spinner, StickyActionBar } from './ui/kit';
import ShippingSettingsCard from './rules/ShippingSettingsCard';
import CartLimitsCard from './rules/CartLimitsCard';
import ReviewSettingsCard from './rules/ReviewSettingsCard';
import NewsletterSettingsCard from './rules/NewsletterSettingsCard';

export default function AdminSettings() {
  usePageTitle('Settings · Admin');
  const [f, setF] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api
      .get('/admin/settings')
      .then(({ data }) => {
        const s = data.settings;
        setF({
          freeShippingThreshold: s.freeShippingThresholdRupees ?? '',
          flatShippingRate: s.flatShippingRateRupees ?? '',
          maxQtyPerItem: s.maxQtyPerItem,
          maxCartLines: s.maxCartLines,
          dispatchCutoffHour: s.dispatchCutoffHour,
          deliveryDaysMin: s.deliveryDaysMin,
          deliveryDaysMax: s.deliveryDaysMax,
          timezone: s.timezone,
          reviewsRequirePurchase: !!s.reviewsRequirePurchase,
          reviewsAutoApprove: !!s.reviewsAutoApprove,
          popularSearches: (s.popularSearches || []).join(', '),
          newsletterDailyLimit: s.newsletterDailyLimit ?? 300,
        });
      })
      .catch((e) => setError(errMsg(e)));
  }, []);

  if (!f) return error ? <Alert>{error}</Alert> : <Spinner />;
  const set = (k) => (e) => setF((p) => ({ ...p, [k]: e.target.value }));

  const save = async (e) => {
    e.preventDefault();
    setError('');
    if (Number(f.deliveryDaysMax) < Number(f.deliveryDaysMin)) {
      return setError('Max delivery days must be at least the minimum.');
    }
    const popular = f.popularSearches
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);
    if (popular.length > 12 || popular.some((t) => t.length > 40)) {
      return setError('Popular searches: up to 12 terms, each ≤ 40 characters.');
    }
    setBusy(true);
    try {
      await api.put('/admin/settings', {
        freeShippingThreshold: Number(f.freeShippingThreshold),
        flatShippingRate: Number(f.flatShippingRate),
        maxQtyPerItem: Number(f.maxQtyPerItem),
        maxCartLines: Number(f.maxCartLines),
        dispatchCutoffHour: Number(f.dispatchCutoffHour),
        deliveryDaysMin: Number(f.deliveryDaysMin),
        deliveryDaysMax: Number(f.deliveryDaysMax),
        timezone: f.timezone.trim(),
        reviewsRequirePurchase: f.reviewsRequirePurchase,
        reviewsAutoApprove: f.reviewsAutoApprove,
        popularSearches: popular,
        newsletterDailyLimit: f.newsletterDailyLimit,
      });
      toast.success('Settings saved');
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={save} className="space-y-5 max-w-[880px] pb-24 lg:pb-6 scroll-pb-28">
      <PageHeader
        title="Store"
        accent="settings"
        actions={
          <Btn type="submit" busy={busy}>
            Save settings
          </Btn>
        }
      />

      {error && <Alert onClose={() => setError('')}>{error}</Alert>}

      <ShippingSettingsCard values={f} onChangeField={set} />
      <CartLimitsCard values={f} onChangeField={set} />
      <ReviewSettingsCard
        values={f}
        onToggle={(k, v) => setF((p) => ({ ...p, [k]: v }))}
        onChangeField={set}
      />

      <NewsletterSettingsCard values={f} onChangeField={set} />

      <StickyActionBar
        floating
        className="lg:hidden"
        actions={
          <Btn type="submit" busy={busy}>
            Save settings
          </Btn>
        }
      />
    </form>
  );
}
