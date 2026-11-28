// src/components/auth/ResendVerification.jsx
// "Send the link again" with a short cooldown so it can't be spammed.
import React, { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { resendVerification } from '@/features/authSlice.js';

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
    <div className={`space-y-2 ${className}`}>
      <button
        type="button"
        onClick={handleResend}
        disabled={sending || cooldown > 0}
        className="w-full py-3 rounded-lg border border-velvet-purple text-velvet-purple hover:bg-velvet-lavender text-xs font-bold uppercase tracking-wider transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {sending ? 'Sending…' : cooldown > 0 ? `Resend available in ${cooldown}s` : 'Resend verification email'}
      </button>
      {feedback.text && (
        <p
          role={feedback.type === 'error' ? 'alert' : 'status'}
          className={`text-[11px] text-center ${feedback.type === 'error' ? 'text-red-600' : 'text-emerald-700'}`}
        >
          {feedback.text}
        </p>
      )}
    </div>
  );
}
