// Tag Shop create-account screen; preserves registration flow and post-signup InboxNotice state.
import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import { register, clearError, clearRegistrationState } from '@/features/authSlice.js';
import { User, Mail, Lock, ArrowRight } from 'lucide-react';

import AuthShell from './AuthShell';
import InboxNotice from './InboxNotice';
import FormField from '@/components/store/ui/FormField';
import InlineAlert from '@/components/store/ui/InlineAlert';
import Button from '@/components/store/ui/Button';
import { cn } from '@/utils/cn';
import { recipes } from '@/theme/recipes';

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
            <Link
              to="/login"
              className={cn(
                'text-velvet-purple hover:text-velvet-plum font-extrabold underline underline-offset-4 inline-flex items-center min-h-[44px] rounded-lg px-1 transition-colors',
                recipes.focusRing
              )}
            >
              Sign in
            </Link>
          </>
        }
      >
        <InboxNotice email={formData.email} message={registrationMessage} />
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
          <Link
            to="/login"
            className={cn(
              'text-velvet-purple hover:text-velvet-plum font-extrabold underline underline-offset-4 inline-flex items-center min-h-[44px] rounded-lg px-1 transition-colors',
              recipes.focusRing
            )}
          >
            Sign in
          </Link>
        </>
      }
    >
      {error && (
        <InlineAlert tone="error" role="alert">
          {typeof error === 'string' ? error : 'Something went wrong. Please try again.'}
        </InlineAlert>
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

        <Button
          type="submit"
          disabled={isLoading}
          className="w-full h-[56px] md:h-[60px] shadow-sticker-sm disabled:shadow-none mt-2"
        >
          <span>{isLoading ? 'Creating account…' : 'Create Account'}</span>
          <ArrowRight className="w-4 h-4" />
        </Button>
      </form>
    </AuthShell>
  );
}
