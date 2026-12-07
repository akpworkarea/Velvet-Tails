// Master animal selector: vertical rail with 4px gold active marker on lg+, horizontal scrolling 44px pills below lg; props: { animals = [], selectedId, onSelect }.
import React from 'react';
import { ChevronRight } from 'lucide-react';
import Card from '../ui/Card';
import StatusPill from '../ui/StatusPill';
import { cn } from '@/utils/cn';

export default function AnimalList({ animals = [], selectedId, onSelect }) {
  return (
    <>
      <div className="lg:hidden flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        {animals.map((p) => {
          const active = selectedId === p._id;
          return (
            <button
              key={p._id}
              type="button"
              onClick={() => onSelect(p._id)}
              aria-pressed={active}
              className={cn(
                'min-h-console-touch px-4 py-2 rounded-full border text-[13px] font-extrabold whitespace-nowrap inline-flex items-center gap-2 transition-colors duration-fast shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-velvet-purple/20',
                active
                  ? 'bg-velvet-purple text-white border-velvet-purple'
                  : 'bg-white text-velvet-plum border-velvet-line hover:border-velvet-purple'
              )}
            >
              <span>{p.name}</span>
              {typeof p.categoryCount === 'number' && (
                <span
                  className={cn(
                    'text-[11px] font-bold tabular-nums',
                    active ? 'text-velvet-lavender' : 'text-velvet-muted'
                  )}
                >
                  {p.categoryCount}
                </span>
              )}
              {!p.isActive && (
                <span
                  className={cn(
                    'text-[10px] uppercase tracking-wider font-extrabold',
                    active ? 'text-velvet-golden' : 'text-velvet-plum'
                  )}
                >
                  Off
                </span>
              )}
            </button>
          );
        })}
      </div>

      <Card className="hidden lg:block !p-2">
        <ul className="space-y-1">
          {animals.map((p) => {
            const active = selectedId === p._id;
            const hasCounts =
              typeof p.categoryCount === 'number' || typeof p.productCount === 'number';
            return (
              <li key={p._id}>
                <button
                  type="button"
                  onClick={() => onSelect(p._id)}
                  aria-pressed={active}
                  className={cn(
                    'w-full text-left flex items-center gap-3 px-3 py-2.5 rounded-console transition-colors duration-fast focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-velvet-purple/20',
                    active
                      ? 'bg-velvet-lavender text-velvet-purple border-l-4 border-velvet-golden pl-2.5'
                      : 'text-velvet-ink hover:bg-velvet-lavender/50'
                  )}
                >
                  <span className="flex-1 min-w-0">
                    <span
                      className={cn(
                        'block text-sm truncate',
                        active ? 'font-extrabold text-velvet-purple' : 'font-bold text-velvet-plum'
                      )}
                    >
                      {p.name}
                    </span>
                    {hasCounts && (
                      <span className="block text-[11px] text-velvet-muted tabular-nums mt-0.5">
                        {p.categoryCount ?? 0} categories · {p.productCount ?? 0} products
                      </span>
                    )}
                  </span>
                  {!p.isActive && <StatusPill tone="warn">Off</StatusPill>}
                  <ChevronRight
                    className={cn(
                      'w-4 h-4 shrink-0',
                      active ? 'text-velvet-purple' : 'text-velvet-muted'
                    )}
                    aria-hidden="true"
                  />
                </button>
              </li>
            );
          })}
        </ul>
      </Card>
    </>
  );
}
