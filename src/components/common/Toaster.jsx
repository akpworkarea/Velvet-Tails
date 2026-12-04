// Tag Shop toast notification stack shared between Storefront and Admin; props: none.
import React, { useEffect, useState } from 'react';
import { Check, X } from 'lucide-react';
import { recipes } from '@/theme/recipes';
import { cn } from '@/utils/cn';

const TONES = {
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

export default function Toaster() {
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

  return (
    <div
      className="fixed z-[70] bottom-4 left-1/2 -translate-x-1/2 sm:left-auto sm:right-6 sm:translate-x-0 w-[calc(100%-2rem)] sm:w-96 space-y-2.5 pb-[env(safe-area-inset-bottom)]"
      aria-live="polite"
    >
      {list.map((t) => {
        const tone = TONES[t.type] || TONES.info;
        return (
          <div
            key={t.id}
            role={t.type === 'error' ? 'alert' : 'status'}
            className={cn(
              'flex items-center gap-3 rounded-[20px] border-3 border-velvet-plum shadow-sticker-sm p-[14px] font-body motion-safe:animate-fadeIn motion-reduce:animate-none',
              tone.cardCls
            )}
          >
            <span
              aria-hidden="true"
              className={cn(
                'w-7 h-7 rounded-full border-3 border-velvet-plum inline-flex items-center justify-center shrink-0 font-extrabold text-sm leading-none',
                tone.discCls
              )}
            >
              {tone.kind === 'check' ? <Check className="w-4 h-4" strokeWidth={3} /> : tone.kind}
            </span>
            <p className="flex-1 text-sm font-bold leading-snug">{t.message}</p>
            <button
              type="button"
              aria-label="Dismiss"
              onClick={() => setList((l) => l.filter((x) => x.id !== t.id))}
              className={cn(
                'w-11 h-11 min-w-[44px] min-h-[44px] -my-2 -mr-1.5 inline-flex items-center justify-center rounded-full text-velvet-plum hover:bg-velvet-lavender/70 transition-colors shrink-0',
                recipes.focusRing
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
