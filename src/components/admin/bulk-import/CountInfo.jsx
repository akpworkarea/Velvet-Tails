// Breakdown of a count by type. Mouse: hover. Phone and tablet: tap the (i).
import React, { useEffect, useRef, useState } from 'react';
import { Info } from 'lucide-react';
import { SHEET_LABELS, totalOf } from '@/utils/bulkImport';

const WIDTH = 230;
const HEIGHT = 200;

export default function CountInfo({ counts, label, children }) {
  const [hover, setHover] = useState(false);
  const [pinned, setPinned] = useState(false);
  const [place, setPlace] = useState({});
  const box = useRef(null);
  const trigger = useRef(null);
  const open = hover || pinned;

  const close = () => {
    setHover(false);
    setPinned(false);
  };
  const position = () => {
    const r = trigger.current.getBoundingClientRect();
    const left = Math.max(8, Math.min(r.right - WIDTH, window.innerWidth - WIDTH - 8));
    const above = r.bottom + HEIGHT > window.innerHeight && r.top > HEIGHT;
    setPlace(above ? { left, bottom: window.innerHeight - r.top + 6 } : { left, top: r.bottom + 6 });
  };

  useEffect(() => {
    if (!open) return undefined;
    const outside = (e) => !box.current?.contains(e.target) && close();
    const escape = (e) => e.key === 'Escape' && close();
    document.addEventListener('pointerdown', outside);
    document.addEventListener('keydown', escape);
    window.addEventListener('scroll', close, true);
    return () => {
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('keydown', escape);
      window.removeEventListener('scroll', close, true);
    };
  }, [open]);

  return (
    <span
      ref={box}
      className="inline-flex items-center gap-1.5 align-middle"
      onPointerEnter={(e) => {
        if (e.pointerType !== 'mouse') return;
        position();
        setHover(true);
      }}
      onPointerLeave={(e) => e.pointerType === 'mouse' && setHover(false)}
    >
      {children}
      <button
        ref={trigger}
        type="button"
        aria-label={label}
        aria-expanded={open}
        className="inline-flex items-center justify-center w-8 h-8 rounded-full text-velvet-purple hover:bg-velvet-lavender focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-velvet-purple/40"
        onClick={() => {
          if (pinned) return close();
          position();
          setPinned(true);
        }}
      >
        <Info className="w-4 h-4" aria-hidden="true" />
      </button>
      {open && (
        <span
          role="tooltip"
          style={{ ...place, width: WIDTH }}
          className="fixed z-50 block rounded-console border border-velvet-line bg-white p-3 text-left text-[13px] font-semibold text-velvet-ink shadow-console"
        >
          {Object.entries(SHEET_LABELS).map(([key, name]) => (
            <span key={key} className="flex justify-between gap-4 py-0.5">
              <span className="text-velvet-muted">{name}</span>
              <span className="tabular-nums">{counts[key] || 0}</span>
            </span>
          ))}
          <span className="flex justify-between gap-4 border-t border-velvet-line mt-1 pt-1.5 font-extrabold">
            <span>Total</span>
            <span className="tabular-nums">{totalOf(counts)}</span>
          </span>
        </span>
      )}
    </span>
  );
}
