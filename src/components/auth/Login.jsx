// Tag Shop sign-in screen; preserves login dispatch, redirect, and unverified-account prompt.
import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { login, clearError } from '@/features/authSlice.js';
import { Lock, Mail, ArrowRight } from 'lucide-react';

import AuthShell from './AuthShell';
import ResendVerification from './ResendVerification';
import FormField from '@/components/store/ui/FormField';
import InlineAlert from '@/components/store/ui/InlineAlert';
import Button from '@/components/store/ui/Button';
import { cn } from '@/utils/cn';
import { recipes } from '@/theme/recipes';

export default function Login() {
  const [formData, setFormData] = useState({ email: '', password: '' });
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const { isLoading, error, isAuthenticated, requiresVerification, verificationEmail } = useSelector(
    (state) => state.auth || {}
  );
  // Return the visitor to where they were headed (path + query)
  const from = location.state?.from ? `${location.state.from.pathname}${location.state.from.search || ''}` : '/';

  useEffect(() => {
    if (isAuthenticated) navigate(from, { replace: true });
  }, [isAuthenticated, navigate, from]);

  useEffect(() => () => dispatch(clearError()), [dispatch]);

  const handleChange = (e) => setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = (e) => {
    e.preventDefault();
    dispatch(login(formData));
  };

  return (
    <AuthShell
      eyebrow="Welcome back"
      title="Sign in to"
      accent="Atelier"
      subtitle="Access your orders, saved addresses, and companion curations."
      footer={
        <>
          Don’t have an account?{' '}
          <Link
            to="/register"
            className={cn(
              'text-velvet-purple hover:text-velvet-plum font-extrabold underline underline-offset-4 inline-flex items-center min-h-[44px] rounded-lg px-1 transition-colors',
              recipes.focusRing
            )}
          >
            Create an account
          </Link>
        </>
      }
    >
      {error && (
        <InlineAlert tone={requiresVerification ? 'soft' : 'error'} role="alert">
          {typeof error === 'string' ? error : 'Something went wrong. Please try again.'}
        </InlineAlert>
      )}

      {requiresVerification && <ResendVerification email={verificationEmail || formData.email} />}

      <form onSubmit={handleSubmit} className="space-y-4">
        <FormField
          label="Email Address"
          icon={Mail}
          type="email"
          name="email"
          autoComplete="email"
          inputMode="email"
          required
          value={formData.email}
          onChange={handleChange}
          placeholder="name@example.com"
        />
        <FormField
          label="Password"
          icon={Lock}
          type="password"
          name="password"
          autoComplete="current-password"
          required
          revealable
          value={formData.password}
          onChange={handleChange}
          placeholder="••••••••"
        />
        <div className="flex justify-end -mt-2">
          <Link
            to="/forgot-password"
            className={cn(
              'min-h-[44px] inline-flex items-center text-sm font-extrabold text-velvet-purple hover:text-velvet-plum underline underline-offset-4 rounded-lg px-1 transition-colors',
              recipes.focusRing
            )}
          >
            Forgot password?
          </Link>
        </div>

        <Button
          type="submit"
          disabled={isLoading}
          className="w-full h-[56px] md:h-[60px] shadow-sticker-sm disabled:shadow-none mt-2"
        >
          <span>{isLoading ? 'Signing in…' : 'Sign In'}</span>
          <ArrowRight className="w-4 h-4" />
        </Button>
      </form>
    </AuthShell>
  );
}
