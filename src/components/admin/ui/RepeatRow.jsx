// Repeatable horizontal row with 8px gap and 40px (44px touch) plum-bordered remove icon button; props: { onRemove, removeLabel = 'Remove', disabled = false, children, className = '' }.
import React from 'react';
import { Trash2 } from 'lucide-react';
import Btn from './Btn';
import { cn } from '@/utils/cn';

export default function RepeatRow({
  onRemove,
  removeLabel = 'Remove',
  disabled = false,
  children,
  className = '',
}) {
  return (
    <div className={cn('flex items-center gap-2', className)}>
      <div className="flex-1 min-w-0">{children}</div>
      <Btn
        variant="dangerOutline"
        onClick={onRemove}
        disabled={disabled}
        aria-label={removeLabel}
        className="w-11 h-11 md:w-10 md:h-10 !min-w-[44px] md:!min-w-[40px] !min-h-[44px] md:!min-h-[40px] !px-0 shrink-0"
      >
        <Trash2 className="w-4 h-4" aria-hidden="true" />
      </Btn>
    </div>
  );
}
