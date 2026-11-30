// Resend email verification button with 30s cooldown; props: { email, className = '' }.
import React, { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { resendVerification } from '@/features/authSlice.js';
import InlineAlert from '@/components/store/ui/InlineAlert';
import { cn } from '@/utils/cn';
import { recipes } from '@/theme/recipes';

const COOLDOWN_SECONDS = 30;

export default function ResendVerification({ email, className = '' }) {
  const dispatch = useDispatch();
  const [cooldown, setCooldown] = useState(0);
  const [feedback, setFeedback] = useState({ type: '', text: '' });
  const [sending, setSending] = useState(false);

  useEffect(() => {
    if (cooldown <= 0) return undefined;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  if (!email) return null;

  const handleResend = async () => {
    setSending(true);
    setFeedback({ type: '', text: '' });
    try {
      const result = await dispatch(resendVerification(email)).unwrap();
      setFeedback({ type: 'ok', text: result?.message || 'Verification email sent. Please check your inbox.' });
      setCooldown(COOLDOWN_SECONDS);
    } catch (err) {
      setFeedback({ type: 'error', text: typeof err === 'string' ? err : 'Could not resend the email. Please try again.' });
    } finally {
      setSending(false);
    }
  };

  return (
    <div className={cn('space-y-3', className)}>
      <button
        type="button"
        onClick={handleResend}
        disabled={sending || cooldown > 0}
        className={cn(
          'w-full min-h-[52px] px-6 py-3 rounded-full bg-white hover:bg-velvet-lavender border-3 border-velvet-plum shadow-sticker-sm text-velvet-purple text-[13px] font-extrabold uppercase tracking-wider transition-colors',
          'disabled:opacity-50 disabled:shadow-none disabled:transform-none disabled:cursor-not-allowed',
          recipes.stickerInteractive,
          recipes.focusRing
        )}
      >
        {sending ? 'Sending…' : cooldown > 0 ? `Resend available in ${cooldown}s` : 'Resend verification email'}
      </button>

      {feedback.text &&
        (feedback.type === 'ok' ? (
          <InlineAlert tone="success" role="status" className="text-[13px]">
            {feedback.text}
          </InlineAlert>
        ) : (
          <p
            role="alert"
            className="flex items-center justify-center gap-2 text-[13px] font-bold text-velvet-plum text-center"
          >
            <span
              aria-hidden="true"
              className="w-5 h-5 rounded-full bg-velvet-golden border-2 border-velvet-plum text-velvet-plum text-xs font-extrabold inline-flex items-center justify-center shrink-0"
            >
              !
            </span>
            <span>{feedback.text}</span>
          </p>
        ))}
    </div>
  );
}
