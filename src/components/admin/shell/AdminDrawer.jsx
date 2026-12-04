// Slide-in admin navigation drawer below lg with flat 60% plum backdrop, scroll lock, and Escape close; props: { open, onClose, groups, counts, userEmail }.
import React, { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import AdminSidebar from './AdminSidebar';

export default function AdminDrawer({ open, onClose, groups, counts, userEmail }) {
  const panelRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const el = panelRef.current;
    let frame = null;
    if (el) {
      frame = requestAnimationFrame(() => {
        el.dataset.open = 'true';
      });
    }

    const onKey = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', onKey);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
      if (frame) cancelAnimationFrame(frame);
      if (el) delete el.dataset.open;
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 lg:hidden flex overflow-hidden"
      role="dialog"
      aria-modal="true"
      aria-label="Admin navigation"
    >
      <div
        aria-hidden="true"
        onClick={onClose}
        className="fixed inset-0 bg-velvet-plum/60 motion-safe:animate-opacityIn motion-reduce:animate-none"
      />
      <div
        ref={panelRef}
        className="relative z-10 w-72 max-w-[85%] h-full bg-gradient-to-b from-velvet-plum to-velvet-purple-dark text-velvet-lavender overflow-y-auto pb-[env(safe-area-inset-bottom)] -translate-x-full opacity-0 data-[open=true]:translate-x-0 data-[open=true]:opacity-100 transition-[transform,opacity] duration-200 ease-out motion-reduce:translate-x-0 motion-reduce:transition-opacity"
      >
        <button
          type="button"
          aria-label="Close"
          onClick={onClose}
          className="absolute top-3 right-3 w-11 h-11 min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-console text-white hover:bg-white/10 transition-colors duration-fast focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-velvet-golden"
        >
          <X className="w-5 h-5" aria-hidden="true" />
        </button>

        <AdminSidebar
          groups={groups}
          counts={counts}
          userEmail={userEmail}
          onItemClick={onClose}
          className="pr-2"
        />
      </div>
    </div>
  );
}
