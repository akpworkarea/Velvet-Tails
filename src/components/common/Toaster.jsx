// Toast notification stack shared between Storefront (sticker) and Admin (console); props: { variant = 'sticker' }.
import React, { useEffect, useState } from 'react';
import { Check, X } from 'lucide-react';
import { recipes } from '@/theme/recipes';
import { cn } from '@/utils/cn';

const STICKER_TONES = {
  success: {
    cardCls: 'bg-velvet-lavender-deep text-velvet-plum',
    discCls: 'bg-velvet-golden text-velvet-plum',
    kind: 'check',
  },
  error: {
    cardCls: 'bg-white text-velvet-plum',
    discCls: 'bg-velvet-golden text-velvet-plum',
    kind: '!',
  },
  info: {
    cardCls: 'bg-white text-velvet-plum',
    discCls: 'bg-velvet-lavender text-velvet-plum',
    kind: 'i',
  },
};

const CONSOLE_TONES = {
  success: {
    cardCls: 'bg-velvet-lavender-deep text-velvet-plum',
    discCls: 'bg-velvet-golden text-velvet-plum',
    kind: 'check',
  },
  error: {
    cardCls: 'bg-white text-velvet-plum',
    discCls: 'bg-velvet-golden text-velvet-plum',
    kind: '!',
  },
  info: {
    cardCls: 'bg-white text-velvet-plum',
    discCls: 'bg-velvet-golden text-velvet-plum',
    kind: 'i',
  },
};

export default function Toaster({ variant = 'sticker' }) {
  const [list, setList] = useState([]);

  useEffect(() => {
    const onToast = (e) => {
      const t = e.detail;
      setList((l) => [...l.slice(-3), t]);
      setTimeout(() => setList((l) => l.filter((x) => x.id !== t.id)), t.duration || 4500);
    };
    window.addEventListener('vt:toast', onToast);
    return () => window.removeEventListener('vt:toast', onToast);
  }, []);

  if (!list.length) return null;

  const isConsole = variant === 'console';
  const palette = isConsole ? CONSOLE_TONES : STICKER_TONES;

  return (
    <div
      className="fixed z-[70] bottom-4 left-1/2 -translate-x-1/2 sm:left-auto sm:right-6 sm:translate-x-0 w-[calc(100%-2rem)] sm:w-96 space-y-2.5 pb-[env(safe-area-inset-bottom)]"
      aria-live="polite"
    >
      {list.map((t) => {
        const tone = palette[t.type] || palette.info;
        return (
          <div
            key={t.id}
            role={t.type === 'error' ? 'alert' : 'status'}
            className={cn(
              'flex items-center gap-3 font-body motion-safe:animate-fadeIn motion-reduce:animate-none',
              isConsole
                ? 'rounded-console border border-velvet-plum shadow-console-modal px-3.5 py-3'
                : 'rounded-[20px] border-3 border-velvet-plum shadow-sticker-sm p-[14px]',
              tone.cardCls
            )}
          >
            <span
              aria-hidden="true"
              className={cn(
                'rounded-full inline-flex items-center justify-center shrink-0 font-extrabold leading-none border-velvet-plum',
                isConsole
                  ? 'w-[22px] h-[22px] border text-xs'
                  : 'w-7 h-7 border-3 text-sm',
                tone.discCls
              )}
            >
              {tone.kind === 'check' ? (
                <Check className={isConsole ? 'w-3.5 h-3.5' : 'w-4 h-4'} strokeWidth={3} />
              ) : (
                tone.kind
              )}
            </span>
            <p className={cn('flex-1 font-bold leading-snug', isConsole ? 'text-[13px]' : 'text-sm')}>
              {t.message}
            </p>
            <button
              type="button"
              aria-label="Dismiss"
              onClick={() => setList((l) => l.filter((x) => x.id !== t.id))}
              className={cn(
                'inline-flex items-center justify-center text-velvet-plum hover:bg-velvet-lavender/70 transition-colors shrink-0',
                isConsole
                  ? 'w-11 h-11 md:w-9 md:h-9 min-w-[44px] min-h-[44px] md:min-w-[36px] md:min-h-[36px] -my-2 -mr-1 rounded-console focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-velvet-purple/20'
                  : cn('w-11 h-11 min-w-[44px] min-h-[44px] -my-2 -mr-1.5 rounded-full', recipes.focusRing)
              )}
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
