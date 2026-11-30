// Centred Tag Shop sticker status screen for not-found, payment, and verification states; props: { tone = 'info', eyebrow, title, message, children, actions = [] }.
import React from 'react';
import { Link } from 'react-router-dom';
import { Check } from 'lucide-react';
import StickerCard from './StickerCard';
import { cn } from '@/utils/cn';
import { recipes } from '@/theme/recipes';

const DISC_TONES = {
  success: 'bg-velvet-golden border-solid text-velvet-plum',
  error: 'bg-white border-dashed text-velvet-plum',
  pending: 'bg-velvet-lavender border-solid text-velvet-purple',
  info: 'bg-velvet-lavender-deep border-solid text-velvet-plum',
};

const BUTTON = {
  primary:
    'min-h-[56px] bg-velvet-purple hover:bg-velvet-purple-dark text-white border-3 border-velvet-plum shadow-sticker-sm rounded-full px-6 py-3',
  secondary:
    'min-h-[52px] bg-white hover:bg-velvet-lavender text-velvet-purple border-3 border-velvet-plum shadow-sticker-sm rounded-full px-6 py-3',
  ghost:
    'min-h-[44px] bg-transparent text-velvet-purple hover:bg-velvet-lavender border-3 border-transparent underline underline-offset-4 rounded-full px-4 py-2',
};

export default function StatusScreen({ tone = 'info', eyebrow, title, message, children, actions = [] }) {
  const discCls = DISC_TONES[tone] || DISC_TONES.info;

  return (
    <div className="bg-velvet-page px-4 py-10 md:py-16 font-body text-velvet-ink">
      <StickerCard
        fill="white"
        shadow="lg"
        className="max-w-[520px] md:max-w-[560px] lg:max-w-[520px] mx-auto rounded-[36px] py-8 px-5 md:py-11 md:px-9 text-center space-y-5 shadow-sticker-lg"
        role={tone === 'error' ? 'alert' : 'status'}
        aria-live="polite"
      >
        <span
          className={cn(
            'mx-auto w-[84px] h-[84px] rounded-full border-3 border-velvet-plum flex items-center justify-center',
            discCls
          )}
        >
          {tone === 'success' && <Check className="w-9 h-9" strokeWidth={2.75} aria-hidden="true" />}
          {tone === 'error' && (
            <span aria-hidden="true" className="font-display font-bold text-4xl leading-none">
              !
            </span>
          )}
          {tone === 'info' && (
            <span aria-hidden="true" className="font-display font-bold text-4xl leading-none">
              i
            </span>
          )}
          {tone === 'pending' && (
            <span
              aria-hidden="true"
              className="w-[34px] h-[34px] rounded-full border-4 border-velvet-lavender-deep border-t-velvet-purple animate-spin motion-reduce:animate-none"
            />
          )}
        </span>

        <div className="space-y-2">
          {eyebrow && (
            <span className="block text-xs font-extrabold uppercase tracking-[0.14em] text-velvet-gold-ink">
              {eyebrow}
            </span>
          )}
          <h1 className="font-display font-bold text-[28px] md:text-[32px] leading-tight text-velvet-plum">
            {title}
          </h1>
          {message && <p className="text-sm md:text-base text-velvet-muted leading-relaxed">{message}</p>}
        </div>

        {children}

        {actions.length > 0 && (
          <div className="flex flex-col gap-3 pt-1">
            {actions.map(({ label, to, onClick, variant = 'primary' }) => {
              const cls = cn(
                'w-full text-sm font-extrabold uppercase tracking-wider inline-flex items-center justify-center text-center transition-colors',
                recipes.stickerInteractive,
                recipes.focusRing,
                BUTTON[variant] || BUTTON.primary
              );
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
      </StickerCard>
    </div>
  );
}
