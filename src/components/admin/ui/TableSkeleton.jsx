// Loading skeleton placeholder matching DataTable desktop rows and mobile cards; props: { rows = 6, cols = 4, dense = false, mobileCards = true, className = '' }.
import React from 'react';
import Card from './Card';
import { cn } from '@/utils/cn';

export default function TableSkeleton({
  rows = 6,
  cols = 4,
  dense = false,
  mobileCards = true,
  className = '',
}) {
  const rowList = Array.from({ length: rows });
  const colList = Array.from({ length: cols });
  const rowCls = dense ? 'h-[44px]' : 'h-[56px]';

  return (
    <div role="status" aria-label="Loading table" aria-busy="true" className={className}>
      <Card className={cn('overflow-hidden', mobileCards && 'hidden md:block')}>
        <div className="bg-velvet-lavender border-b border-velvet-line px-4 py-3 flex gap-4">
          {colList.map((_, c) => (
            <div
              key={c}
              className="h-3 flex-1 max-w-[120px] rounded bg-velvet-lavender-deep motion-safe:animate-pulse motion-reduce:animate-none"
            />
          ))}
        </div>
        <div className="divide-y divide-velvet-line">
          {rowList.map((_, r) => (
            <div key={r} className={cn('px-4 flex items-center gap-4', rowCls)}>
              {colList.map((_, c) => (
                <div
                  key={c}
                  className={cn(
                    'h-3.5 rounded bg-velvet-lavender motion-safe:animate-pulse motion-reduce:animate-none',
                    c === 0 ? 'w-44' : 'flex-1 max-w-[100px]'
                  )}
                />
              ))}
            </div>
          ))}
        </div>
      </Card>

      {mobileCards && (
        <div className="md:hidden space-y-3">
          {rowList.slice(0, 4).map((_, r) => (
            <Card key={r} className="p-4 space-y-2.5">
              <div className="h-4 w-2/3 rounded bg-velvet-lavender motion-safe:animate-pulse motion-reduce:animate-none" />
              <div className="h-3 w-1/2 rounded bg-velvet-lavender motion-safe:animate-pulse motion-reduce:animate-none" />
              <div className="h-9 w-full rounded-console bg-velvet-lavender/70 motion-safe:animate-pulse motion-reduce:animate-none" />
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
