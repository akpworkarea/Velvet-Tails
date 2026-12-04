// Responsive modal dialog (bottom sheet below md, centered dialog from md) with optional footer slot; props: { open, onClose, title, children, footer = null, wide = false }.
import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import { cn } from '@/utils/cn';

export default function Modal({ open, onClose, title, children, footer = null, wide = false }) {
  useEffect(() => {
    if (!open) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKey = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[60] flex items-end md:items-center justify-center p-0 md:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div
        aria-hidden="true"
        onClick={onClose}
        className="fixed inset-0 bg-velvet-plum/60 motion-safe:animate-opacityIn motion-reduce:animate-none"
      />
      <div
        className={cn(
          'relative z-10 bg-white border border-velvet-plum shadow-console-modal w-full max-h-[90dvh] flex flex-col overflow-hidden rounded-t-console-lg md:rounded-console-lg motion-safe:animate-slideUp md:motion-safe:animate-fadeIn motion-reduce:animate-none',
          wide ? 'md:max-w-3xl' : 'md:max-w-lg'
        )}
      >
        <div className="flex items-center justify-between gap-3 px-5 md:px-6 py-4 border-b border-velvet-line bg-white shrink-0">
          <h2 className="font-display font-semibold text-lg text-velvet-plum">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="w-11 h-11 md:w-9 md:h-9 min-w-[44px] min-h-[44px] md:min-w-[36px] md:min-h-[36px] -mr-1.5 inline-flex items-center justify-center rounded-console text-velvet-muted hover:text-velvet-plum hover:bg-velvet-lavender transition-colors duration-fast focus-visible:outline-none focus-visible:border-velvet-purple focus-visible:ring-2 focus-visible:ring-velvet-purple/20 shrink-0"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="p-5 md:p-6 overflow-y-auto flex-1">{children}</div>

        {footer && (
          <div className="px-5 md:px-6 py-3.5 bg-velvet-lavender/60 border-t border-velvet-line flex flex-col-reverse sm:flex-row sm:justify-end gap-2 shrink-0 pb-[calc(0.875rem+env(safe-area-inset-bottom))] md:pb-3.5 [&>*]:w-full [&>*]:sm:w-auto">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}
