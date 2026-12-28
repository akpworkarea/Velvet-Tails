// Mouse only: while the pointer is over a picture, Crop / Replace / Delete at the top and "Click to edit" at the bottom.
import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Crop, RefreshCw, Trash2 } from 'lucide-react';
import { cn } from '@/utils/cn';

const PICTURE = '[data-pic], [aria-label="Message"] figure';

const whereIs = (el) => {
  if (el.dataset.pic) {
    const [area, at] = el.dataset.pic.split('-');
    return { area, at: Number(at) };
  }
  return { area: 'text', at: [...document.querySelectorAll('[aria-label="Message"] figure')].indexOf(el) };
};

export default function HoverActions({ selected, canCrop, onCrop, onReplace, onDelete }) {
  const [over, setOver] = useState(null); // { where, top, left }

  useEffect(() => {
    if (!window.matchMedia('(hover: hover)').matches) return undefined;
    const move = (e) => {
      if (e.target.closest?.('[data-hover-actions]')) return;
      const picture = e.target.closest?.(PICTURE);
      if (!picture) return setOver(null);
      const r = picture.getBoundingClientRect();
      return setOver({ where: whereIs(picture), top: r.top + 6, bottom: r.bottom - 6, left: r.left + r.width / 2 });
    };
    const hide = () => setOver(null);
    document.addEventListener('mouseover', move);
    window.addEventListener('scroll', hide, true);
    return () => {
      document.removeEventListener('mouseover', move);
      window.removeEventListener('scroll', hide, true);
    };
  }, []);

  // the full bar is already open for this picture
  if (!over || (selected && selected.area === over.where.area && selected.at === over.where.at)) return null;

  const actions = [
    canCrop(over.where) && ['Quick crop', Crop, onCrop],
    ['Quick replace', RefreshCw, onReplace],
    ['Quick delete', Trash2, onDelete],
  ].filter(Boolean);

  return createPortal(
    <>
    <span style={{ top: over.bottom, left: over.left }} className="fixed z-40 -translate-x-1/2 -translate-y-full whitespace-nowrap pointer-events-none rounded-md bg-velvet-plum/90 text-white text-[11px] font-bold px-2 py-1">
      Click to edit
    </span>
    <div data-hover-actions style={{ top: over.top, left: over.left }} className="fixed z-40 -translate-x-1/2 flex gap-0.5 p-0.5 rounded-xl bg-white border border-velvet-line shadow-lg">
      {actions.map(([label, Icon, run]) => (
        <button
          key={label}
          type="button"
          aria-label={label}
          title={label.replace('Quick ', '').replace(/^./, (c) => c.toUpperCase())}
          onClick={() => { const { where } = over; setOver(null); run(where); }}
          className={cn('w-8 h-8 inline-flex items-center justify-center rounded-lg hover:bg-velvet-page', Icon === Trash2 && 'text-red-700')}
        >
          <Icon className="w-4 h-4" aria-hidden="true" />
        </button>
      ))}
    </div>
    </>,
    document.body
  );
}
