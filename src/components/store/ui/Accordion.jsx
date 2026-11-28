import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';

export default function Accordion({ title, children, defaultOpen = false }) {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <div className="border-b border-velvet-line font-body">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full py-4 flex items-center justify-between text-left text-xs sm:text-sm font-semibold text-velvet-ink hover:text-velvet-purple transition-colors"
      >
        <span>{title}</span>
        <ChevronDown
          className={`w-4 h-4 text-velvet-muted transition-transform duration-200 ${
            isOpen ? 'rotate-180 text-velvet-purple' : ''
          }`}
        />
      </button>
      {isOpen && (
        <div className="pb-4 text-xs sm:text-sm text-velvet-muted leading-relaxed animate-fadeIn">
          {children}
        </div>
      )}
    </div>
  );
}