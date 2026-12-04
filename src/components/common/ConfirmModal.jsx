// Tag Shop confirmation dialog shared between Storefront and Admin with Escape close and focus restoration; props: { isOpen, onClose, onConfirm, title, message, confirmText = 'Confirm', cancelText = 'Cancel', type = 'danger' }.
import React, { useEffect, useId, useRef } from 'react';
import { cn } from '@/utils/cn';
import { recipes } from '@/theme/recipes';
import Overlay from '@/components/store/ui/Overlay';

const TONES = {
  danger: {
    disc: 'bg-velvet-plum text-velvet-golden',
    symbol: '!',
    confirmBtn: 'bg-velvet-plum hover:bg-velvet-plum-soft text-white border-3 border-velvet-plum shadow-sticker-sm',
  },
  warning: {
    disc: 'bg-velvet-golden text-velvet-plum',
    symbol: '!',
    confirmBtn: 'bg-velvet-golden hover:bg-velvet-golden-dark text-velvet-plum border-3 border-velvet-plum shadow-sticker-sm',
  },
  primary: {
    disc: 'bg-velvet-lavender-deep text-velvet-purple',
    symbol: '?',
    confirmBtn: 'bg-velvet-purple hover:bg-velvet-purple-dark text-white border-3 border-velvet-plum shadow-sticker-sm',
  },
};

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

    return () => {
      if (prevFocus && typeof prevFocus.focus === 'function') prevFocus.focus();
    };
  }, [isOpen]);

  const tone = TONES[type] || TONES.danger;

  return (
    <Overlay
      isOpen={isOpen}
      onClose={onClose}
      placement="center"
      labelledBy={title ? titleId : undefined}
      describedBy={message ? descId : undefined}
    >
      <div className="relative z-10 w-full max-w-[400px] bg-white border-3 border-velvet-plum rounded-[28px] shadow-sticker-lg p-6 sm:p-7 text-center space-y-4 font-body motion-safe:animate-fadeIn motion-reduce:animate-none">
        <span
          aria-hidden="true"
          className={cn(
            'mx-auto w-14 h-14 rounded-full border-3 border-velvet-plum flex items-center justify-center font-display font-semibold text-2xl leading-none',
            tone.disc
          )}
        >
          {tone.symbol}
        </span>

        {title && (
          <h3 id={titleId} className="font-display font-semibold text-[22px] text-velvet-plum leading-snug">
            {title}
          </h3>
        )}

        {message && (
          <p id={descId} className="text-sm text-velvet-muted leading-relaxed whitespace-pre-line">
            {message}
          </p>
        )}

        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <button
            type="button"
            onClick={() => {
              onConfirm?.();
              onClose?.();
            }}
            className={cn(
              'flex-1 min-h-[48px] px-5 py-3 rounded-full font-body text-sm font-extrabold uppercase tracking-wider transition-colors',
              tone.confirmBtn,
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
              'flex-1 min-h-[48px] px-5 py-3 rounded-full bg-white hover:bg-velvet-lavender text-velvet-plum border-3 border-velvet-plum shadow-sticker-sm font-body text-sm font-extrabold uppercase tracking-wider transition-colors',
              recipes.stickerInteractive,
              recipes.focusRing
            )}
          >
            {cancelText}
          </button>
        </div>
      </div>
    </Overlay>
  );
}
