// src/components/store/ui/StatusScreen.jsx
// One branded "result" screen (payment, email verification, …) so they all look alike.
import React from 'react';
import { Link } from 'react-router-dom';
import { Check, X, Mail, Loader2 } from 'lucide-react';

const TONES = {
  success: { wrap: 'bg-emerald-100 text-emerald-700', Icon: Check },
  error: { wrap: 'bg-red-100 text-red-600', Icon: X },
  pending: { wrap: 'bg-velvet-lavender text-velvet-purple', Icon: Loader2, spin: true },
  info: { wrap: 'bg-velvet-lavender text-velvet-purple', Icon: Mail },
};

const BUTTON = {
  primary:
    'bg-velvet-purple hover:bg-velvet-purple-dark text-white shadow-md',
  secondary:
    'border border-velvet-purple text-velvet-purple hover:bg-velvet-lavender',
  ghost: 'text-velvet-muted hover:text-velvet-purple',
};

export default function StatusScreen({ tone = 'info', eyebrow, title, message, children, actions = [] }) {
  const { wrap, Icon, spin } = TONES[tone] || TONES.info;

  return (
    <div className="px-4 py-10 sm:py-20 font-body text-velvet-ink">
      <div
        className="max-w-md mx-auto bg-white border border-velvet-line rounded-3xl shadow-card p-7 sm:p-10 text-center space-y-5"
        role={tone === 'error' ? 'alert' : 'status'}
        aria-live="polite"
      >
        <span className={`mx-auto w-16 h-16 rounded-full flex items-center justify-center ${wrap}`}>
          <Icon className={`w-8 h-8 ${spin ? 'animate-spin' : ''}`} strokeWidth={2} />
        </span>

        <div className="space-y-2">
          {eyebrow && (
            <span className="block text-[10px] font-bold uppercase tracking-widest text-velvet-golden-dark">
              {eyebrow}
            </span>
          )}
          <h1 className="font-display text-2xl sm:text-3xl text-velvet-ink">{title}</h1>
          {message && <p className="text-sm text-velvet-muted leading-relaxed">{message}</p>}
        </div>

        {children}

        {actions.length > 0 && (
          <div className="flex flex-col gap-3 pt-1">
            {actions.map(({ label, to, onClick, variant = 'primary' }) => {
              const cls = `w-full px-6 py-3.5 rounded-lg text-xs font-bold uppercase tracking-wider text-center transition-colors ${BUTTON[variant]}`;
              return to ? (
                <Link key={label} to={to} className={cls}>
                  {label}
                </Link>
              ) : (
                <button key={label} type="button" onClick={onClick} className={cls}>
                  {label}
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
