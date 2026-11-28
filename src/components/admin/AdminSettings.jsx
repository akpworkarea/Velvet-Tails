// Store settings – GET/PUT /api/admin/settings. Bind money inputs to the …Rupees strings (guide §9.12).
import React, { useEffect, useState } from 'react';
import api, { errMsg } from '@/services/api';
import usePageTitle from '@/hooks/usePageTitle';
import { toast } from '@/utils/toast';
import { PageHeader, Card, Btn, Field, Toggle, Alert, Spinner } from './ui/kit';
import { inputCls } from './ui/helpers';

export default function AdminSettings() {
  usePageTitle('Settings · Admin');
  const [f, setF] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api.get('/admin/settings').then(({ data }) => {
      const s = data.settings;
      setF({
        freeShippingThreshold: s.freeShippingThresholdRupees ?? '', flatShippingRate: s.flatShippingRateRupees ?? '',
        maxQtyPerItem: s.maxQtyPerItem, maxCartLines: s.maxCartLines, dispatchCutoffHour: s.dispatchCutoffHour,
        deliveryDaysMin: s.deliveryDaysMin, deliveryDaysMax: s.deliveryDaysMax, timezone: s.timezone,
        reviewsRequirePurchase: !!s.reviewsRequirePurchase, reviewsAutoApprove: !!s.reviewsAutoApprove,
        popularSearches: (s.popularSearches || []).join(', '),
      });
    }).catch((e) => setError(errMsg(e)));
  }, []);

  if (!f) return error ? <Alert>{error}</Alert> : <Spinner />;
  const set = (k) => (e) => setF((p) => ({ ...p, [k]: e.target.value }));

  const save = async (e) => {
    e.preventDefault();
    setError('');
    if (Number(f.deliveryDaysMax) < Number(f.deliveryDaysMin)) return setError('Max delivery days must be at least the minimum.');
    const popular = f.popularSearches.split(',').map((t) => t.trim()).filter(Boolean);
    if (popular.length > 12 || popular.some((t) => t.length > 40)) return setError('Popular searches: up to 12 terms, each ≤ 40 characters.');
    setBusy(true);
    try {
      await api.put('/admin/settings', {
        freeShippingThreshold: Number(f.freeShippingThreshold), flatShippingRate: Number(f.flatShippingRate),
        maxQtyPerItem: Number(f.maxQtyPerItem), maxCartLines: Number(f.maxCartLines), dispatchCutoffHour: Number(f.dispatchCutoffHour),
        deliveryDaysMin: Number(f.deliveryDaysMin), deliveryDaysMax: Number(f.deliveryDaysMax), timezone: f.timezone.trim(),
        reviewsRequirePurchase: f.reviewsRequirePurchase, reviewsAutoApprove: f.reviewsAutoApprove, popularSearches: popular,
      });
      toast.success('Settings saved');
    } catch (err) { setError(errMsg(err)); } finally { setBusy(false); }
  };

  return (
    <form onSubmit={save} className="space-y-6 max-w-3xl">
      <PageHeader title="Store" accent="settings" actions={<Btn type="submit" busy={busy}>Save settings</Btn>} />
      {error && <Alert onClose={() => setError('')}>{error}</Alert>}
      <Card className="p-6 space-y-4"><h2 className="font-display font-bold text-lg">Shipping</h2>
        <div className="grid sm:grid-cols-2 gap-4">
          <Field label="Free shipping at or above (₹)" hint="Checked after discounts"><input className={inputCls} type="number" min="0" step="0.01" value={f.freeShippingThreshold} onChange={set('freeShippingThreshold')} /></Field>
          <Field label="Flat shipping rate (₹)" hint="Charged below the threshold"><input className={inputCls} type="number" min="0" step="0.01" value={f.flatShippingRate} onChange={set('flatShippingRate')} /></Field>
          <Field label="Dispatch cut-off hour (0–23)" hint="Orders before this hour ship the same day"><input className={inputCls} type="number" min="0" max="23" value={f.dispatchCutoffHour} onChange={set('dispatchCutoffHour')} /></Field>
          <Field label="Timezone" hint="IANA name, e.g. Asia/Kolkata"><input className={inputCls} value={f.timezone} onChange={set('timezone')} /></Field>
          <Field label="Delivery days · min"><input className={inputCls} type="number" min="0" value={f.deliveryDaysMin} onChange={set('deliveryDaysMin')} /></Field>
          <Field label="Delivery days · max"><input className={inputCls} type="number" min="0" value={f.deliveryDaysMax} onChange={set('deliveryDaysMax')} /></Field>
        </div></Card>
      <Card className="p-6 space-y-4"><h2 className="font-display font-bold text-lg">Cart limits</h2>
        <div className="grid sm:grid-cols-2 gap-4"><Field label="Max quantity per item"><input className={inputCls} type="number" min="1" value={f.maxQtyPerItem} onChange={set('maxQtyPerItem')} /></Field><Field label="Max cart lines"><input className={inputCls} type="number" min="1" value={f.maxCartLines} onChange={set('maxCartLines')} /></Field></div></Card>
      <Card className="p-6 space-y-4"><h2 className="font-display font-bold text-lg">Reviews & search</h2>
        <div className="space-y-3"><Toggle checked={f.reviewsRequirePurchase} onChange={(v) => setF((p) => ({ ...p, reviewsRequirePurchase: v }))} label="Only buyers with a delivered order can review" /><Toggle checked={f.reviewsAutoApprove} onChange={(v) => setF((p) => ({ ...p, reviewsAutoApprove: v }))} label="Publish reviews automatically (off = moderate every review)" /></div>
        <Field label="Pinned popular searches" hint="Comma separated, up to 12"><input className={inputCls} value={f.popularSearches} onChange={set('popularSearches')} placeholder="velvet collar, cat bed, engraved tag" /></Field></Card>
    </form>
  );
}
