// Details over the list: full screen on a phone, slides in from the right on a narrow tablet.
import React, { useEffect, useRef } from 'react';
import { X } from 'lucide-react';

export default function SidePanel({ title, onClose, children }) {
  const panel = useRef(null);
  const close = useRef(onClose);
  useEffect(() => {
    close.current = onClose;
  });

  useEffect(() => {
    const before = document.activeElement;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    panel.current?.focus();
    // a confirm box opened from here handles its own Escape
    const onKey = (e) => e.key === 'Escape' && !document.querySelector('[class*="z-[60]"]') && close.current();
    document.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = overflow;
      document.removeEventListener('keydown', onKey);
      before?.focus?.();
    };
  }, []);

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-velvet-plum/40" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div ref={panel} tabIndex={-1} role="dialog" aria-modal="true" aria-label={title} className="flex h-full w-full md:max-w-[520px] flex-col bg-velvet-page outline-none">
        <div className="flex items-center gap-2 border-b border-velvet-line bg-white px-3 py-2">
          <h2 className="min-w-0 flex-1 break-words font-display font-semibold text-lg text-velvet-plum">{title}</h2>
          <button type="button" aria-label="Close details" onClick={onClose} className="inline-flex w-11 h-11 shrink-0 items-center justify-center rounded-full hover:bg-velvet-lavender">
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-4 text-[13px]" style={{ paddingBottom: 'calc(1rem + env(safe-area-inset-bottom, 0px))' }}>
          {children}
        </div>
      </div>
    </div>
  );
}
