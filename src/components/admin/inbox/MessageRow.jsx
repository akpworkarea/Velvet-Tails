// Collapsed contact inbox row button showing sender, topic/order, preview, status pill, date, and rotating chevron; props: { message, isOpen, onToggle, tone, panelId }.
import React from 'react';
import { ChevronRight } from 'lucide-react';
import { formatDate } from '@/utils/formatters';
import StatusPill from '../ui/StatusPill';
import { cn } from '@/utils/cn';

export default function MessageRow({
  message,
  isOpen,
  onToggle,
  tone,
  panelId,
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-expanded={isOpen}
      aria-controls={panelId}
      className="w-full text-left px-4 py-3 min-h-[56px] flex items-center gap-3 hover:bg-velvet-lavender/40 transition-colors duration-fast focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-velvet-purple/25"
    >
      <div className="flex-1 min-w-0">
        <p className="text-sm truncate">
          <span className="font-bold text-velvet-ink">{message.name}</span>
          <span className="font-normal text-velvet-muted">
            {' '}
            · {message.topic}
            {message.orderNumber ? ` · ${message.orderNumber}` : ''}
          </span>
        </p>
        <p className="text-[13px] text-velvet-muted truncate mt-0.5">
          {message.message}
        </p>
      </div>

      <div className="flex items-center gap-2.5 shrink-0">
        <StatusPill tone={tone}>{message.status}</StatusPill>
        <span className="hidden sm:inline text-[12.5px] text-velvet-muted tabular-nums whitespace-nowrap">
          {formatDate(message.createdAt)}
        </span>
        <ChevronRight
          className={cn(
            'w-4 h-4 text-velvet-muted transition-transform duration-fast motion-reduce:transition-none shrink-0',
            isOpen && 'rotate-90 text-velvet-purple'
          )}
          aria-hidden="true"
        />
      </div>
    </button>
  );
}
