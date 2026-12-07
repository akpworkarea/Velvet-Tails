// Horizontal underline tab strip with 44px touch targets, ARIA tablist roles, and keyboard navigation; props: { items = [], tabs, value, onChange, className = '' }.
import React, { useRef } from 'react';
import { cn } from '@/utils/cn';

export default function Tabs({ items, tabs, value, onChange, className = '' }) {
  const list = items || tabs || [];
  const btnRefs = useRef([]);

  const handleKeyDown = (e, idx) => {
    if (!list.length) return;
    let nextIdx = null;
    if (e.key === 'ArrowRight') nextIdx = (idx + 1) % list.length;
    else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + list.length) % list.length;
    else if (e.key === 'Home') nextIdx = 0;
    else if (e.key === 'End') nextIdx = list.length - 1;

    if (nextIdx !== null) {
      e.preventDefault();
      btnRefs.current[nextIdx]?.focus();
      onChange?.(list[nextIdx].value);
    }
  };

  return (
    <div
      role="tablist"
      className={cn(
        'flex items-center gap-2 overflow-x-auto no-scrollbar border-b border-velvet-line mb-5',
        className
      )}
    >
      {list.map((tab, idx) => {
        const active = tab.value === value;
        return (
          <button
            key={tab.value}
            ref={(el) => {
              btnRefs.current[idx] = el;
            }}
            type="button"
            role="tab"
            aria-selected={active}
            tabIndex={active ? 0 : -1}
            onClick={() => onChange?.(tab.value)}
            onKeyDown={(e) => handleKeyDown(e, idx)}
            className={cn(
              'min-h-[44px] px-4 py-2 -mb-px border-b-2 text-[13.5px] font-extrabold capitalize whitespace-nowrap inline-flex items-center gap-2 transition-colors duration-fast focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-velvet-purple/20 rounded-t-console shrink-0',
              active
                ? 'border-velvet-purple text-velvet-purple'
                : 'border-transparent text-velvet-muted hover:text-velvet-plum hover:border-velvet-line'
            )}
          >
            <span>{tab.label}</span>
            {typeof tab.count === 'number' && (
              <span
                className={cn(
                  'px-1.5 py-0.5 rounded-full text-[10.5px] font-extrabold tabular-nums border leading-none',
                  active
                    ? 'bg-velvet-lavender text-velvet-purple border-velvet-purple/30'
                    : 'bg-velvet-lavender/60 text-velvet-muted border-velvet-line'
                )}
              >
                {tab.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
