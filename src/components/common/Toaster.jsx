// src/components/common/Toaster.jsx
import React, { useEffect, useState } from 'react';
import { Check, AlertCircle, Info, X } from 'lucide-react';

const TONES = {
  success: { cls: 'border-emerald-200 bg-emerald-50 text-emerald-900', Icon: Check, icon: 'text-emerald-600' },
  error: { cls: 'border-red-200 bg-red-50 text-red-800', Icon: AlertCircle, icon: 'text-red-600' },
  info: { cls: 'border-velvet-line bg-white text-velvet-ink', Icon: Info, icon: 'text-velvet-purple' },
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
      className="fixed z-[70] bottom-4 left-1/2 -translate-x-1/2 sm:left-auto sm:right-6 sm:translate-x-0 w-[calc(100%-2rem)] sm:w-96 space-y-2 pb-[env(safe-area-inset-bottom)]"
      aria-live="polite"
    >
      {list.map((t) => {
        const tone = TONES[t.type] || TONES.info;
        const Icon = tone.Icon;
        return (
          <div
            key={t.id}
            role={t.type === 'error' ? 'alert' : 'status'}
            className={`flex items-start gap-3 rounded-2xl border px-4 py-3 shadow-pop font-body text-xs animate-fadeIn ${tone.cls}`}
          >
            <Icon className={`w-4 h-4 mt-0.5 shrink-0 ${tone.icon}`} />
            <p className="flex-1 leading-relaxed">{t.message}</p>
            <button
              type="button"
              aria-label="Dismiss"
              onClick={() => setList((l) => l.filter((x) => x.id !== t.id))}
              className="opacity-60 hover:opacity-100"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
