import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { updateProfile, changePassword } from '@/features/authSlice';
import usePageTitle from '@/hooks/usePageTitle';
import FormField from '@/components/store/ui/FormField';
import { toast } from '@/utils/toast';

const card = 'bg-white border border-velvet-line rounded-3xl shadow-card p-6 sm:p-8 space-y-5';
const btn = 'px-6 py-3 rounded-lg bg-velvet-purple hover:bg-velvet-purple-dark text-white text-xs font-bold uppercase tracking-wider disabled:opacity-50';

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
    setBusy(true); setErr('');
    const res = await dispatch(updateProfile({ name: name.trim() }));
    setBusy(false);
    if (updateProfile.fulfilled.match(res)) toast.success('Profile updated'); else setErr(res.payload);
  };

  const savePw = async (e) => {
    e.preventDefault();
    const { newPassword, confirm, currentPassword } = pw;
    if (newPassword.length < 6) return setPwErr('New password must be at least 6 characters.');
    if (newPassword === currentPassword) return setPwErr('New password must be different from the current one.');
    if (newPassword !== confirm) return setPwErr('Passwords do not match.');
    setPwBusy(true); setPwErr('');
    const res = await dispatch(changePassword({ currentPassword, newPassword }));
    setPwBusy(false);
    if (changePassword.fulfilled.match(res)) { toast.success('Password changed. Other devices were signed out.'); setPw({ currentPassword: '', newPassword: '', confirm: '' }); } else setPwErr(res.payload);
  };

  return (
    <div className="space-y-6">
      <form onSubmit={saveName} className={card}>
        <h2 className="font-display font-bold text-lg">Personal details</h2>
        <FormField label="Full name" name="name" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} required />
        <FormField label="Email" value={user?.email || ''} disabled readOnly hint={user?.emailVerified ? 'Verified · email can’t be changed here' : 'Email can’t be changed here'} />
        {err && <p role="alert" className="text-xs text-red-600">{err}</p>}
        <button type="submit" disabled={busy || name.trim() === user?.name} className={btn}>{busy ? 'Saving…' : 'Save changes'}</button>
      </form>

      <form onSubmit={savePw} className={card}>
        <h2 className="font-display font-bold text-lg">Change password</h2>
        <FormField label="Current password" type="password" revealable autoComplete="current-password" value={pw.currentPassword} onChange={(e) => setPw({ ...pw, currentPassword: e.target.value })} required />
        <FormField label="New password" type="password" revealable autoComplete="new-password" value={pw.newPassword} onChange={(e) => setPw({ ...pw, newPassword: e.target.value })} required hint="At least 6 characters" />
        <FormField label="Confirm new password" type="password" revealable autoComplete="new-password" value={pw.confirm} onChange={(e) => setPw({ ...pw, confirm: e.target.value })} required />
        {pwErr && <p role="alert" className="text-xs text-red-600">{pwErr}</p>}
        <button type="submit" disabled={pwBusy} className={btn}>{pwBusy ? 'Updating…' : 'Update password'}</button>
      </form>
    </div>
  );
}
