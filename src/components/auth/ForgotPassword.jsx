// POST /api/auth/forgot-password – identical response whether or not the email exists (guide §6.9)
import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { Link } from 'react-router-dom';
import { Mail, ArrowRight, CheckCircle2 } from 'lucide-react';
import { forgotPassword } from '@/features/authSlice.js';
import usePageTitle from '@/hooks/usePageTitle';
import AuthShell from './AuthShell';
import FormField from '@/components/store/ui/FormField';

export default function ForgotPassword() {
  usePageTitle('Forgot password');
  const dispatch = useDispatch();
  const [email, setEmail] = useState('');
  const [state, setState] = useState({ busy: false, done: '', error: '' });

  const submit = async (e) => {
    e.preventDefault();
    setState({ busy: true, done: '', error: '' });
    const res = await dispatch(forgotPassword(email));
    if (forgotPassword.fulfilled.match(res)) setState({ busy: false, done: res.payload, error: '' });
    else setState({ busy: false, done: '', error: res.payload }); // 429 → "5 per hour"
  };

  return (
    <AuthShell eyebrow="Account recovery" title="Reset your" accent="password" subtitle="Enter your email and we’ll send you a secure reset link." footer={<>Remembered it? <Link to="/login" className="text-velvet-purple font-semibold hover:underline">Back to sign in</Link></>}>
      {state.done ? (
        <div role="status" className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 flex gap-2.5">
          <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{state.done} The link expires in 1 hour. Check your spam folder if it doesn’t arrive.</span>
        </div>
      ) : (
        <form onSubmit={submit} className="space-y-4">
          {state.error && <div role="alert" className="p-3.5 rounded-xl text-xs border bg-red-50 border-red-200 text-red-700">{state.error}</div>}
          <FormField label="Email Address" icon={Mail} type="email" name="email" autoComplete="email" inputMode="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@example.com" />
          <button type="submit" disabled={state.busy} className="w-full py-3.5 px-6 rounded-lg bg-velvet-purple hover:bg-velvet-purple-dark text-white font-semibold uppercase tracking-wider text-xs shadow-md disabled:opacity-50 flex items-center justify-center gap-2">
            <span>{state.busy ? 'Sending…' : 'Send reset link'}</span><ArrowRight className="w-4 h-4" />
          </button>
        </form>
      )}
    </AuthShell>
  );
}
