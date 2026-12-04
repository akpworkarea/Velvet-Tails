// Pagination bar with Previous/Next buttons and numbered md+ page pills; props: { page, totalPages, onPage }.
import React from 'react';
import Btn from './Btn';
import { cn } from '@/utils/cn';

function buildPageList(page, totalPages) {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }
  const pages = new Set([1, totalPages, page - 1, page, page + 1]);
  const sorted = [...pages].filter((n) => n >= 1 && n <= totalPages).sort((a, b) => a - b);
  const out = [];
  for (let i = 0; i < sorted.length; i += 1) {
    if (i > 0 && sorted[i] - sorted[i - 1] > 1) out.push('…');
    out.push(sorted[i]);
  }
  return out;
}

export default function Pager({ page, totalPages, onPage }) {
  if (!totalPages || totalPages <= 1) return null;

  const items = buildPageList(page, totalPages);

  return (
    <nav
      aria-label="Pagination"
      className="flex flex-wrap items-center justify-between gap-3 pt-4 text-xs text-velvet-muted"
    >
      <span className="font-semibold tabular-nums">
        Page {page} of {totalPages}
      </span>

      <div className="flex items-center gap-1.5">
        <Btn
          variant="outline"
          size="sm"
          disabled={page <= 1}
          onClick={() => onPage(page - 1)}
        >
          Previous
        </Btn>

        <div className="hidden md:flex items-center gap-1">
          {items.map((item, idx) =>
            item === '…' ? (
              <span key={`e-${idx}`} className="px-1.5 text-velvet-muted select-none">
                …
              </span>
            ) : (
              <button
                key={item}
                type="button"
                aria-current={item === page ? 'page' : undefined}
                onClick={() => onPage(item)}
                className={cn(
                  'min-w-[34px] h-[34px] px-2 rounded-console text-xs font-extrabold tabular-nums transition-colors duration-fast focus-visible:outline-none focus-visible:border-velvet-purple focus-visible:ring-2 focus-visible:ring-velvet-purple/20',
                  item === page
                    ? 'bg-velvet-purple text-white border border-velvet-purple'
                    : 'bg-white border border-velvet-line text-velvet-ink hover:bg-velvet-lavender'
                )}
              >
                {item}
              </button>
            )
          )}
        </div>

        <Btn
          variant="outline"
          size="sm"
          disabled={page >= totalPages}
          onClick={() => onPage(page + 1)}
        >
          Next
        </Btn>
      </div>
    </nav>
  );
}
