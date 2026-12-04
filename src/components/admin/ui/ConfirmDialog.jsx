// Plum Console confirmation dialog with Escape close and focus restoration; props: { isOpen, onClose, onConfirm, title, message, confirmText = 'Confirm', cancelText = 'Cancel', type = 'danger' }.
import React, { useEffect, useId, useRef } from 'react';
import Btn from './Btn';
import { cn } from '@/utils/cn';

const TONES = {
  danger: {
    disc: 'bg-velvet-plum text-velvet-golden',
    symbol: '!',
    variant: 'danger',
    customCls: '',
  },
  warning: {
    disc: 'bg-velvet-golden text-velvet-plum',
    symbol: '!',
    variant: 'primary',
    customCls: '!bg-velvet-golden hover:!bg-velvet-golden-dark !text-velvet-plum !border-velvet-plum',
  },
  primary: {
    disc: 'bg-velvet-lavender-deep text-velvet-purple',
    symbol: '?',
    variant: 'primary',
    customCls: '',
  },
};

export default function ConfirmDialog({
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

  const tone = TONES[type] || TONES.danger;

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center p-4 font-body"
      role="dialog"
      aria-modal="true"
      aria-labelledby={title ? titleId : undefined}
      aria-describedby={message ? descId : undefined}
    >
      <div
        aria-hidden="true"
        onClick={onClose}
        className="fixed inset-0 bg-velvet-plum/60 motion-safe:animate-opacityIn motion-reduce:animate-none"
      />
      <div className="relative z-10 w-full max-w-[380px] bg-white border border-velvet-plum rounded-console-lg shadow-console-modal p-6 text-center space-y-3.5 motion-safe:animate-fadeIn motion-reduce:animate-none">
        <span
          aria-hidden="true"
          className={cn(
            'mx-auto w-12 h-12 rounded-full border border-velvet-plum flex items-center justify-center font-display font-semibold text-xl leading-none',
            tone.disc
          )}
        >
          {tone.symbol}
        </span>

        {title && (
          <h3 id={titleId} className="font-display font-semibold text-xl text-velvet-plum leading-snug">
            {title}
          </h3>
        )}

        {message && (
          <p id={descId} className="text-[13px] text-velvet-muted leading-relaxed whitespace-pre-line">
            {message}
          </p>
        )}

        <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
          <Btn
            variant={tone.variant}
            onClick={() => {
              onConfirm?.();
              onClose?.();
            }}
            className={cn('flex-1', tone.customCls)}
          >
            {confirmText}
          </Btn>
          <Btn
            ref={cancelRef}
            variant="outline"
            onClick={onClose}
            className="flex-1"
          >
            {cancelText}
          </Btn>
        </div>
      </div>
    </div>
  );
}
