// Tag Shop confirmation dialog with Escape/backdrop close and focus restoration; props: { isOpen, onClose, onConfirm, title, message, confirmText = 'Confirm', cancelText = 'Cancel', type = 'danger' }.
import React, { useEffect, useId, useRef } from 'react';
import { AlertTriangle } from 'lucide-react';
import { cn } from '@/utils/cn';
import { recipes } from '@/theme/recipes';

export default function ConfirmModal({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  type = 'danger',
}) {
  const titleId = useId();
  const descId = useId();
  const cancelRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return undefined;
    const prevFocus = document.activeElement;
    cancelRef.current?.focus();

    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose?.();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      if (prevFocus && typeof prevFocus.focus === 'function') prevFocus.focus();
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const confirmStyle =
    type === 'primary'
      ? 'bg-velvet-purple hover:bg-velvet-purple-dark text-white'
      : 'bg-velvet-plum hover:bg-velvet-ink text-white';

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto font-body"
      role="dialog"
      aria-modal="true"
      aria-labelledby={title ? titleId : undefined}
      aria-describedby={message ? descId : undefined}
    >
      <div
        aria-hidden="true"
        className="fixed inset-0 bg-velvet-plum/60 transition-opacity duration-fast"
        onClick={onClose}
      />

      <div className="flex min-h-full items-center justify-center p-4">
        <div className="relative w-full max-w-[380px] bg-white border-3 border-velvet-plum rounded-[28px] shadow-sticker-lg p-6 sm:p-7 text-center space-y-4">
          <span
            aria-hidden="true"
            className="mx-auto w-14 h-14 rounded-full bg-velvet-golden border-3 border-velvet-plum text-velvet-plum flex items-center justify-center shadow-sticker-sm"
          >
            <AlertTriangle className="w-6 h-6" strokeWidth={2.25} />
          </span>

          {title && (
            <h3 id={titleId} className="font-display font-semibold text-2xl text-velvet-plum">
              {title}
            </h3>
          )}

          {message && (
            <p id={descId} className="text-sm text-velvet-muted leading-relaxed whitespace-pre-line">
              {message}
            </p>
          )}

          <div className="flex flex-col gap-3 pt-2">
            <button
              type="button"
              onClick={() => {
                onConfirm?.();
                onClose?.();
              }}
              className={cn(
                'w-full min-h-[48px] px-6 py-3 rounded-full border-3 border-velvet-plum shadow-sticker-sm font-body text-sm font-extrabold uppercase tracking-wider transition-colors',
                confirmStyle,
                recipes.stickerInteractive,
                recipes.focusRing
              )}
            >
              {confirmText}
            </button>
            <button
              ref={cancelRef}
              type="button"
              onClick={onClose}
              className={cn(
                'w-full min-h-[48px] px-6 py-3 rounded-full bg-white hover:bg-velvet-lavender text-velvet-plum border-3 border-velvet-plum shadow-sticker-sm font-body text-sm font-extrabold uppercase tracking-wider transition-colors',
                recipes.stickerInteractive,
                recipes.focusRing
              )}
            >
              {cancelText}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
