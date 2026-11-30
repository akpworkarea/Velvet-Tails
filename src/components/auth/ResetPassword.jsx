// POST /api/auth/reset-password { token, password } → logs in on success (guide §10.2)
import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Lock, ArrowRight } from 'lucide-react';
import { resetPassword } from '@/features/authSlice.js';
import usePageTitle from '@/hooks/usePageTitle';
import AuthShell from './AuthShell';
import FormField from '@/components/store/ui/FormField';
import InlineAlert from '@/components/store/ui/InlineAlert';
import Button from '@/components/store/ui/Button';
import StatusScreen from '@/components/store/ui/StatusScreen';
import { cn } from '@/utils/cn';
import { recipes } from '@/theme/recipes';

export default function ResetPassword() {
  usePageTitle('Choose a new password');
  const [params] = useSearchParams();
  const token = params.get('token');
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [f, setF] = useState({ password: '', confirm: '' });
  const [state, setState] = useState({ busy: false, error: '', expired: false });

  if (!token) return <StatusScreen tone="error" title="Invalid reset link" message="This link is missing its token. Please request a new one." actions={[{ label: 'Request new link', onClick: () => navigate('/forgot-password') }]} />;

  const submit = async (e) => {
    e.preventDefault();
    if (f.password.length < 6) return setState({ busy: false, error: 'Password must be at least 6 characters.', expired: false });
    if (f.password !== f.confirm) return setState({ busy: false, error: 'Passwords do not match.', expired: false });
    setState({ busy: true, error: '', expired: false });
    const res = await dispatch(resetPassword({ token, password: f.password }));
    if (resetPassword.fulfilled.match(res)) navigate('/', { replace: true });
    else setState({ busy: false, error: res.payload, expired: /invalid|expired/i.test(res.payload || '') });
  };

  return (
    <AuthShell eyebrow="Almost there" title="Choose a new" accent="password" subtitle="You’ll be signed in automatically, and signed out on all other devices.">
      <form onSubmit={submit} className="space-y-4">
        {state.error && (
          <InlineAlert tone="error" role="alert">
            {state.error}{' '}
            {state.expired && (
              <Link
                to="/forgot-password"
                className={cn(
                  'font-extrabold underline underline-offset-2 text-velvet-purple hover:text-velvet-plum ml-1 rounded-sm',
                  recipes.focusRing
                )}
              >
                Request a new link
              </Link>
            )}
          </InlineAlert>
        )}
        <FormField
          label="New password"
          icon={Lock}
          type="password"
          name="password"
          autoComplete="new-password"
          required
          revealable
          value={f.password}
          onChange={(e) => setF({ ...f, password: e.target.value })}
          hint="At least 6 characters"
        />
        <FormField
          label="Confirm password"
          icon={Lock}
          type="password"
          name="confirm"
          autoComplete="new-password"
          required
          revealable
          value={f.confirm}
          onChange={(e) => setF({ ...f, confirm: e.target.value })}
        />
        <Button
          type="submit"
          disabled={state.busy}
          className="w-full h-[56px] md:h-[60px] shadow-sticker-sm disabled:shadow-none"
        >
          <span>{state.busy ? 'Saving…' : 'Reset password'}</span>
          <ArrowRight className="w-4 h-4" />
        </Button>
      </form>
    </AuthShell>
  );
}
