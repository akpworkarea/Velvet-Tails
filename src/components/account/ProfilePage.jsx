// Account profile & password settings (/account); preserves validations, toast notices, and page-level alerts.
import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Check } from 'lucide-react';
import { updateProfile, changePassword } from '@/features/authSlice';
import usePageTitle from '@/hooks/usePageTitle';
import FormField from '@/components/store/ui/FormField';
import StickerCard from '@/components/store/ui/StickerCard';
import Button from '@/components/store/ui/Button';
import InlineAlert from '@/components/store/ui/InlineAlert';
import { toast } from '@/utils/toast';
import NewsletterPreference from './NewsletterPreference';

export default function ProfilePage() {
  usePageTitle('My profile');
  const dispatch = useDispatch();
  const user = useSelector((s) => s.auth.user);
  const [name, setName] = useState(user?.name || '');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [pw, setPw] = useState({ currentPassword: '', newPassword: '', confirm: '' });
  const [pwBusy, setPwBusy] = useState(false);
  const [pwErr, setPwErr] = useState('');

  const saveName = async (e) => {
    e.preventDefault();
    if (name.trim().length < 2) return setErr('Name must be at least 2 characters.');
    setBusy(true);
    setErr('');
    const res = await dispatch(updateProfile({ name: name.trim() }));
    setBusy(false);
    if (updateProfile.fulfilled.match(res)) toast.success('Profile updated');
    else setErr(res.payload);
  };

  const savePw = async (e) => {
    e.preventDefault();
    const { newPassword, confirm, currentPassword } = pw;
    if (newPassword.length < 6) return setPwErr('New password must be at least 6 characters.');
    if (newPassword === currentPassword) return setPwErr('New password must be different from the current one.');
    if (newPassword !== confirm) return setPwErr('Passwords do not match.');
    setPwBusy(true);
    setPwErr('');
    const res = await dispatch(changePassword({ currentPassword, newPassword }));
    setPwBusy(false);
    if (changePassword.fulfilled.match(res)) {
      toast.success('Password changed. Other devices were signed out.');
      setPw({ currentPassword: '', newPassword: '', confirm: '' });
    } else {
      setPwErr(res.payload);
    }
  };

  return (
    <div className="space-y-6">
      <StickerCard as="form" onSubmit={saveName} fill="white" shadow="md" className="p-5 md:p-7 space-y-5">
        <h3 className="font-display font-semibold text-[22px] text-velvet-plum">Personal details</h3>
        <FormField
          label="Full name"
          name="name"
          autoComplete="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
        <FormField
          label="Email"
          value={user?.email || ''}
          disabled
          readOnly
          className="[&_input]:border-dashed [&_input]:bg-velvet-lavender [&_input]:text-velvet-muted [&_input:disabled]:bg-velvet-lavender"
          hint={
            user?.emailVerified ? (
              <span className="inline-flex items-center gap-1.5 font-semibold text-velvet-plum">
                <Check className="w-4 h-4 text-velvet-purple shrink-0" strokeWidth={2.75} aria-hidden="true" />
                <span>Verified · email can’t be changed here</span>
              </span>
            ) : (
              'Email can’t be changed here'
            )
          }
        />
        {err && (
          <InlineAlert tone="error" role="alert">
            {err}
          </InlineAlert>
        )}
        <Button
          type="submit"
          disabled={busy || name.trim() === user?.name}
          className="w-full md:w-auto min-h-[52px] px-7 shadow-sticker-sm disabled:shadow-none"
        >
          {busy ? 'Saving…' : 'Save changes'}
        </Button>
      </StickerCard>

      <StickerCard as="form" onSubmit={savePw} fill="white" shadow="md" className="p-5 md:p-7 space-y-5">
        <h3 className="font-display font-semibold text-[22px] text-velvet-plum">Change password</h3>
        <FormField
          label="Current password"
          type="password"
          revealable
          autoComplete="current-password"
          value={pw.currentPassword}
          onChange={(e) => setPw({ ...pw, currentPassword: e.target.value })}
          required
        />
        <FormField
          label="New password"
          type="password"
          revealable
          autoComplete="new-password"
          value={pw.newPassword}
          onChange={(e) => setPw({ ...pw, newPassword: e.target.value })}
          required
          hint="At least 6 characters"
        />
        <FormField
          label="Confirm new password"
          type="password"
          revealable
          autoComplete="new-password"
          value={pw.confirm}
          onChange={(e) => setPw({ ...pw, confirm: e.target.value })}
          required
        />
        {pwErr && (
          <InlineAlert tone="error" role="alert">
            {pwErr}
          </InlineAlert>
        )}
        <Button
          type="submit"
          disabled={pwBusy}
          className="w-full md:w-auto min-h-[52px] px-7 shadow-sticker-sm disabled:shadow-none"
        >
          {pwBusy ? 'Updating…' : 'Update password'}
        </Button>
      </StickerCard>

      <NewsletterPreference />
    </div>
  );
}
