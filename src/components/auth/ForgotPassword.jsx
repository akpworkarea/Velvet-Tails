// POST /api/auth/forgot-password – identical response whether or not the email exists (guide §6.9)
import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { Link } from 'react-router-dom';
import { Mail, ArrowRight } from 'lucide-react';
import { forgotPassword } from '@/features/authSlice.js';
import usePageTitle from '@/hooks/usePageTitle';
import AuthShell from './AuthShell';
import FormField from '@/components/store/ui/FormField';
import InlineAlert from '@/components/store/ui/InlineAlert';
import Button from '@/components/store/ui/Button';
import { cn } from '@/utils/cn';
import { recipes } from '@/theme/recipes';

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
    <AuthShell
      eyebrow="Account recovery"
      title="Reset your"
      accent="password"
      subtitle="Enter your email and we’ll send you a secure reset link."
      footer={
        <>
          Remembered it?{' '}
          <Link
            to="/login"
            className={cn(
              'text-velvet-purple hover:text-velvet-plum font-extrabold underline underline-offset-4 inline-flex items-center min-h-[44px] rounded-lg px-1 transition-colors',
              recipes.focusRing
            )}
          >
            Back to sign in
          </Link>
        </>
      }
    >
      {state.done ? (
        <InlineAlert tone="success" role="status">
          {state.done} The link expires in 1 hour. Check your spam folder if it doesn’t arrive.
        </InlineAlert>
      ) : (
        <form onSubmit={submit} className="space-y-4">
          {state.error && (
            <InlineAlert tone="error" role="alert">
              {state.error}
            </InlineAlert>
          )}
          <FormField
            label="Email Address"
            icon={Mail}
            type="email"
            name="email"
            autoComplete="email"
            inputMode="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@example.com"
          />
          <Button
            type="submit"
            disabled={state.busy}
            className="w-full h-[56px] md:h-[60px] shadow-sticker-sm disabled:shadow-none"
          >
            <span>{state.busy ? 'Sending…' : 'Send reset link'}</span>
            <ArrowRight className="w-4 h-4" />
          </Button>
        </form>
      )}
    </AuthShell>
  );
}
