// Bottom action bar: mobile-only fixed bar by default, or floating desktop sticky card + mobile flush bar when floating=true; props: { show = true, floating = false, message, actionLabel = 'Save', onAction, busy = false, disabled = false, actions = null, children = null, className = '' }.
import React from 'react';
import Btn from './Btn';
import { cn } from '@/utils/cn';

export default function StickyActionBar({
  show = true,
  floating = false,
  message,
  actionLabel = 'Save',
  onAction,
  busy = false,
  disabled = false,
  actions = null,
  children = null,
  className = '',
}) {
  if (!show) return null;

  if (floating) {
    const slot = actions || children;
    return (
      <div
        className={cn(
          'fixed inset-x-0 bottom-0 z-30 bg-white border-t border-velvet-plum shadow-console-modal px-4 py-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] flex items-center gap-3',
          'lg:sticky lg:inset-x-auto lg:bottom-3 lg:z-20 lg:border lg:rounded-[14px] lg:px-5 lg:py-3.5 lg:justify-between lg:gap-4',
          className
        )}
      >
        {message && (
          <span className="hidden lg:inline text-[13px] font-bold text-velvet-plum truncate">
            {message}
          </span>
        )}
        <div
          className={cn(
            'flex items-center gap-3 w-full lg:w-auto lg:ml-auto [&>*]:flex-1 lg:[&>*]:flex-initial',
            !slot && 'justify-end'
          )}
        >
          {slot || (
            <Btn busy={busy} disabled={disabled} onClick={onAction}>
              {actionLabel}
            </Btn>
          )}
        </div>
      </div>
    );
  }

  return (
    <div
      className={cn(
        'lg:hidden fixed inset-x-0 bottom-0 z-30 bg-white border-t border-velvet-plum shadow-console-modal px-4 py-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] flex items-center justify-between gap-3',
        className
      )}
    >
      <span className="text-[13px] font-bold text-velvet-plum truncate">{message}</span>
      {actions || (
        <Btn
          size="sm"
          busy={busy}
          disabled={disabled}
          onClick={onAction}
          className="shrink-0"
        >
          {actionLabel}
        </Btn>
      )}
    </div>
  );
}
