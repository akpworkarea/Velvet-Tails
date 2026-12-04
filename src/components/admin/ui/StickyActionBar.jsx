// Fixed bottom action bar below lg for pending mobile saves with safe-area padding; props: { show = true, message, actionLabel = 'Save', onAction, busy = false, disabled = false, className = '' }.
import React from 'react';
import Btn from './Btn';
import { cn } from '@/utils/cn';

export default function StickyActionBar({
  show = true,
  message,
  actionLabel = 'Save',
  onAction,
  busy = false,
  disabled = false,
  className = '',
}) {
  if (!show) return null;

  return (
    <div
      className={cn(
        'lg:hidden fixed inset-x-0 bottom-0 z-30 bg-white border-t border-velvet-plum shadow-console-modal px-4 py-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] flex items-center justify-between gap-3',
        className
      )}
    >
      <span className="text-[13px] font-bold text-velvet-plum truncate">{message}</span>
      <Btn
        size="sm"
        busy={busy}
        disabled={disabled}
        onClick={onAction}
        className="shrink-0"
      >
        {actionLabel}
      </Btn>
    </div>
  );
}
