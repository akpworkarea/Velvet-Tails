// Shared address form used by checkout and account address book; props: { initial, onSubmit, onCancel, submitLabel = 'Save address', showLabel = true, showDefault = true }.
import React, { useState } from 'react';
import FormField from '@/components/store/ui/FormField';
import Button from '@/components/store/ui/Button';
import InlineAlert from '@/components/store/ui/InlineAlert';
import { errMsg } from '@/services/api';
import { cleanPhone, validateAddress } from '@/utils/address';

const digits = (v) => v.replace(/\D/g, '');

const EMPTY = { label: 'Home', name: '', phone: '', street: '', city: '', state: '', pincode: '', isDefault: false };

export default function AddressForm({ initial, onSubmit, onCancel, submitLabel = 'Save address', showLabel = true, showDefault = true }) {
  const [f, setF] = useState({ ...EMPTY, ...(initial || {}), phone: initial?.phone || '' });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [busy, setBusy] = useState(false);

  const set = (e) => {
    const { name, value } = e.target;
    setF((p) => ({ ...p, [name]: name === 'phone' ? cleanPhone(value) : name === 'pincode' ? digits(value).slice(0, 6) : value }));
  };

  const submit = async (e) => {
    e.preventDefault();
    const v = validateAddress(f);
    setErrors(v);
    if (Object.keys(v).length) return;
    setBusy(true);
    setServerError('');
    try {
      await onSubmit({
        ...(showLabel ? { label: f.label.trim() || 'Home' } : {}),
        name: f.name.trim(), phone: cleanPhone(f.phone), street: f.street.trim(), city: f.city.trim(), state: f.state.trim(), pincode: f.pincode,
        ...(showDefault ? { isDefault: !!f.isDefault } : {}),
      });
    } catch (err) {
      setServerError(errMsg(err));
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} noValidate className="space-y-4 font-body">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {showLabel && <FormField className="sm:col-span-2" label="Label" name="label" maxLength={30} value={f.label} onChange={set} placeholder="Home, Work…" />}
        <FormField className="sm:col-span-2" label="Full name" required name="name" autoComplete="name" value={f.name} onChange={set} error={errors.name} placeholder="e.g. Aditi Sharma" />
        <FormField className="sm:col-span-2" label="Phone number" required type="tel" name="phone" autoComplete="tel-national" inputMode="numeric" value={f.phone} onChange={set} error={errors.phone} hint="10-digit mobile number for delivery updates" placeholder="9876543210" />
        <FormField className="sm:col-span-2" label="Street address" required name="street" autoComplete="street-address" value={f.street} onChange={set} error={errors.street} placeholder="Flat / House no, Building, Street" />
        <FormField label="City" required name="city" autoComplete="address-level2" value={f.city} onChange={set} error={errors.city} />
        <FormField label="State" required name="state" autoComplete="address-level1" value={f.state} onChange={set} error={errors.state} />
        <FormField className="sm:col-span-2" label="Pincode" required name="pincode" autoComplete="postal-code" inputMode="numeric" value={f.pincode} onChange={set} error={errors.pincode} placeholder="6-digit postal code" />
      </div>
      {showDefault && (
        <label className="min-h-[44px] inline-flex items-center gap-3 text-sm font-semibold text-velvet-plum cursor-pointer">
          <input
            type="checkbox"
            checked={!!f.isDefault}
            onChange={(e) => setF((p) => ({ ...p, isDefault: e.target.checked }))}
            className="w-5 h-5 accent-velvet-purple rounded border-2 border-velvet-plum"
          />
          <span>Make this my default address</span>
        </label>
      )}
      {serverError && <InlineAlert tone="error">{serverError}</InlineAlert>}
      <div className="flex flex-col sm:flex-row gap-3 pt-1">
        <Button type="submit" disabled={busy} className="w-full sm:w-auto min-h-[52px] px-7">
          {busy ? 'Saving…' : submitLabel}
        </Button>
        {onCancel && (
          <Button type="button" variant="outline" onClick={onCancel} className="w-full sm:w-auto min-h-[52px] px-7">
            Cancel
          </Button>
        )}
      </div>
    </form>
  );
}
