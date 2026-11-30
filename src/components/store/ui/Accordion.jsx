// Collapsible Tag Shop accordion row with dashed divider and animated grid-rows body; props: { title, children, defaultOpen = false }.
import React, { useState } from 'react';
import { Plus, Minus } from 'lucide-react';
import { cn } from '@/utils/cn';
import { recipes } from '@/theme/recipes';

export default function Accordion({ title, children, defaultOpen = false }) {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <div className="border-b-2 border-dashed border-velvet-lavender-deep last:border-b-0 font-body">
      <button
        type="button"
        onClick={() => setIsOpen((o) => !o)}
        aria-expanded={isOpen}
        className={cn(
          'group w-full min-h-[56px] py-3 md:py-3.5 flex items-center justify-between gap-4 text-left rounded-xl',
          recipes.focusRing
        )}
      >
        <span className="font-display font-semibold text-lg md:text-[20px] leading-snug text-velvet-plum group-hover:text-velvet-purple transition-colors">
          {title}
        </span>
        <span
          aria-hidden="true"
          className={cn(
            'w-9 h-9 shrink-0 rounded-full border-3 border-velvet-plum flex items-center justify-center transition-colors duration-200',
            isOpen
              ? 'bg-velvet-golden text-velvet-plum'
              : 'bg-white text-velvet-plum group-hover:bg-velvet-lavender'
          )}
        >
          {isOpen ? <Minus className="w-4 h-4" strokeWidth={2.75} /> : <Plus className="w-4 h-4" strokeWidth={2.75} />}
        </span>
      </button>

      <div
        className={cn(
          'grid motion-safe:transition-[grid-template-rows,opacity] duration-200 ease-out',
          isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0 invisible'
        )}
      >
        <div className="overflow-hidden">
          <div className="pb-4 md:pb-5 text-sm md:text-base text-velvet-muted leading-relaxed">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}