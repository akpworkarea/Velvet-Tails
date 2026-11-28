import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import { register, clearError, clearRegistrationState } from '@/features/authSlice.js';
import { User, Mail, Lock, ArrowRight, MailCheck } from 'lucide-react';

import AuthShell from './AuthShell';
import ResendVerification from './ResendVerification';
import FormField from '@/components/store/ui/FormField';

export default function Register() {
  const [formData, setFormData] = useState({ name: '', email: '', password: '' });
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { isLoading, error, isAuthenticated, registrationSuccess, registrationMessage } = useSelector(
    (state) => state.auth || {}
  );

  useEffect(() => {
    if (isAuthenticated) navigate('/', { replace: true });
  }, [isAuthenticated, navigate]);

  useEffect(
    () => () => {
      dispatch(clearError());
      dispatch(clearRegistrationState());
    },
    [dispatch]
  );

  const handleChange = (e) => setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = (e) => {
    e.preventDefault();
    dispatch(register(formData));
  };

  // Registration needs email verification: tell the user what happens next
  if (registrationSuccess) {
    return (
      <AuthShell
        eyebrow="Almost there"
        title="Check your"
        accent="inbox"
        footer={
          <>
            Already verified?{' '}
            <Link to="/login" className="text-velvet-purple font-semibold hover:underline">
              Sign in
            </Link>
          </>
        }
      >
        <div className="space-y-5 text-center lg:text-left">
          <span className="mx-auto lg:mx-0 w-14 h-14 rounded-full bg-velvet-lavender text-velvet-purple flex items-center justify-center">
            <MailCheck className="w-7 h-7" />
          </span>
          <p className="text-sm text-velvet-muted leading-relaxed">
            {registrationMessage || 'We’ve sent a verification link to'}{' '}
            <span className="font-semibold text-velvet-ink break-all">{formData.email}</span>. Open it to activate your
            account. It may take a minute, and check your spam folder too.
          </p>
          <ResendVerification email={formData.email} />
        </div>
      </AuthShell>
    );
  }

  return (
    <AuthShell
      eyebrow="Join The Velvet Tails"
      title="Create an"
      accent="Account"
      subtitle="Crafted for seamless orders, wishlist saves, and luxury member updates."
      footer={
        <>
          Already have an account?{' '}
          <Link to="/login" className="text-velvet-purple font-semibold hover:underline">
            Sign in
          </Link>
        </>
      }
    >
      {error && (
        <div role="alert" className="p-3.5 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700">
          {typeof error === 'string' ? error : 'Something went wrong. Please try again.'}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <FormField
          label="Full Name"
          icon={User}
          name="name"
          autoComplete="name"
          required
          value={formData.name}
          onChange={handleChange}
          placeholder="Aditi Sharma"
        />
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
          autoComplete="new-password"
          minLength={6}
          required
          revealable
          hint="At least 6 characters"
          value={formData.password}
          onChange={handleChange}
          placeholder="Create a password"
        />

        <button
          type="submit"
          disabled={isLoading}
          className="w-full py-3.5 px-6 rounded-lg bg-velvet-purple hover:bg-velvet-purple-dark text-white font-semibold uppercase tracking-wider text-xs transition-colors shadow-md disabled:opacity-50 flex items-center justify-center gap-2 mt-2"
        >
          <span>{isLoading ? 'Creating account…' : 'Create Account'}</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </form>
    </AuthShell>
  );
}
