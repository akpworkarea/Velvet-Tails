// Collapsible dashed-divider facet section for FilterPanel; props: { title, defaultOpen = true, children }.
import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { cn } from '@/utils/cn';
import { recipes } from '@/theme/recipes';

export default function FilterSection({ title, defaultOpen = true, children }) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div className="border-b-2 border-dashed border-velvet-lavender-deep py-4 first:pt-0 last:border-b-0">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className={cn(
          'flex items-center justify-between w-full text-left min-h-[44px] lg:min-h-[32px] rounded-lg px-1 -mx-1',
          recipes.focusRing
        )}
      >
        <span className="text-[13px] font-body font-extrabold uppercase tracking-wider text-velvet-plum">
          {title}
        </span>
        <ChevronDown
          className={cn(
            'w-4 h-4 text-velvet-plum transition-transform duration-fast',
            open && 'rotate-180'
          )}
        />
      </button>
      {open && <div className="pt-3">{children}</div>}
    </div>
  );
}
