import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { login, clearError } from '@/features/authSlice.js';
import { Lock, Mail, ArrowRight, MailWarning } from 'lucide-react';

import AuthShell from './AuthShell';
import ResendVerification from './ResendVerification';
import FormField from '@/components/store/ui/FormField';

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
          <Link to="/register" className="text-velvet-purple font-semibold hover:underline">
            Create an account
          </Link>
        </>
      }
    >
      {error && (
        <div
          role="alert"
          className={`p-3.5 rounded-xl text-xs border flex gap-2.5 ${
            requiresVerification ? 'bg-amber-50 border-amber-200 text-amber-900' : 'bg-red-50 border-red-200 text-red-700'
          }`}
        >
          {requiresVerification && <MailWarning className="w-4 h-4 shrink-0 mt-0.5" />}
          <span>{typeof error === 'string' ? error : 'Something went wrong. Please try again.'}</span>
        </div>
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
        <div className="text-right -mt-2">
          <Link to="/forgot-password" className="text-xs text-velvet-purple font-semibold hover:underline">Forgot password?</Link>
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="w-full py-3.5 px-6 rounded-lg bg-velvet-purple hover:bg-velvet-purple-dark text-white font-semibold uppercase tracking-wider text-xs transition-colors shadow-md disabled:opacity-50 flex items-center justify-center gap-2 mt-2"
        >
          <span>{isLoading ? 'Signing in…' : 'Sign In'}</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </form>
    </AuthShell>
  );
}
