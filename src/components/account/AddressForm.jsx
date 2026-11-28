// src/components/account/AddressForm.jsx – shared by checkout + address book (rules: guide §4.2)
import React, { useState } from 'react';
import FormField from '@/components/store/ui/FormField';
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
    <form onSubmit={submit} noValidate className="space-y-4">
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
        <label className="flex items-center gap-2.5 text-xs text-velvet-ink cursor-pointer">
          <input type="checkbox" checked={!!f.isDefault} onChange={(e) => setF((p) => ({ ...p, isDefault: e.target.checked }))} className="w-4 h-4 accent-velvet-purple" /> Make this my default address
        </label>
      )}
      {serverError && <p role="alert" className="text-xs text-red-600">{serverError}</p>}
      <div className="flex gap-3">
        <button type="submit" disabled={busy} className="px-6 py-3 rounded-lg bg-velvet-purple hover:bg-velvet-purple-dark text-white text-xs font-bold uppercase tracking-wider disabled:opacity-50">{busy ? 'Saving…' : submitLabel}</button>
        {onCancel && <button type="button" onClick={onCancel} className="px-6 py-3 rounded-lg border border-velvet-line text-xs font-bold uppercase tracking-wider text-velvet-muted hover:text-velvet-ink">Cancel</button>}
      </div>
    </form>
  );
}
