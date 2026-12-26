// Controls for the clicked picture. With a mouse: a compact icon bar beside it, names on hover.
// Touch screens (no hover): a panel from the bottom with a word under each icon.
import React, { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Crop, Image, LayoutGrid, PanelTop, RefreshCw, Square, Trash2, X } from 'lucide-react';
import { Btn } from '../ui/kit';
import { cn } from '@/utils/cn';
import { cropUrl, keepOf } from '@/utils/newsletterFormat';

const ICONS = {
  crop: Crop, replace: RefreshCw, banner: PanelTop, group: LayoutGrid, delete: Trash2,
  left: ArrowLeft, right: ArrowRight, up: ArrowUp, down: ArrowDown, full: Image, half: Square,
};
const PHONE = '(max-width: 639px), (hover: none)'; // "touch layout": phones and tablets
const HINTS = {
  crop: 'Choose which part to keep', replace: 'Pick another picture in its place', banner: 'Move it to the top, full width',
  group: 'Move it down with the other pictures', delete: 'Remove it. Undo brings it back', left: 'Move it to the left',
  right: 'Move it to the right', up: 'Move it above the line before', down: 'Move it below the next line',
  full: 'Show it as wide as the email', half: 'Show it at half size',
};
const SHORT = { banner: 'Banner', group: 'Group', left: 'Left', right: 'Right' };
const watchPhone = (changed) => {
  const query = window.matchMedia(PHONE);
  query.addEventListener('change', changed);
  return () => query.removeEventListener('change', changed);
};
const isPhone = () => window.matchMedia(PHONE).matches;
const findPicture = ({ area, at }) =>
  area === 'text' ? document.querySelectorAll('[aria-label="Message"] figure')[at] : document.querySelector(`[data-pic="${area}-${at}"]`);

export default function PicturePanel({ where, title, url, ratio, rows, onKeep, onClose }) {
  const box = useRef(null);
  const [cropping, setCropping] = useState(false);
  const [hint, setHint] = useState(null); // { label, text }
  const phone = useSyncExternalStore(watchPhone, isPhone);

  // below the picture if there is room, else above, else over it; always inside the screen
  const place = () => {
    const panel = box.current;
    if (!panel) return;
    if (isPhone()) {
      panel.style.top = '';
      panel.style.left = '';
      return;
    }
    const picture = findPicture(where);
    if (!picture) return;
    // the hover text goes above when there is no room below
    requestAnimationFrame(() => { panel.dataset.hintUp = panel.getBoundingClientRect().bottom > window.innerHeight - 70 ? '1' : ''; });
    const r = picture.getBoundingClientRect();
    const { offsetWidth: w, offsetHeight: h } = panel;
    let top = r.bottom + 8;
    if (top + h > window.innerHeight - 8) top = r.top - h - 8 >= 8 ? r.top - h - 8 : window.innerHeight - h - 8;
    panel.style.top = `${Math.max(8, top)}px`;
    panel.style.left = `${Math.max(8, Math.min(r.left + r.width / 2 - w / 2, window.innerWidth - w - 8))}px`;
  };
  useLayoutEffect(place);

  useEffect(() => {
    // phone: keep the tapped picture visible above the sheet
    const picture = findPicture(where);
    if (picture && box.current && window.matchMedia(PHONE).matches) {
      const hidden = picture.getBoundingClientRect().bottom > window.innerHeight - box.current.offsetHeight - 12;
      if (hidden) picture.scrollIntoView({ block: 'start', behavior: 'smooth' });
    }
  }, [where]);

  useEffect(() => {
    const outside = (e) => {
      if (!box.current?.contains(e.target) && !e.target.closest?.('[data-pic], figure')) onClose();
    };
    const escape = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('pointerdown', outside);
    document.addEventListener('keydown', escape);
    window.addEventListener('scroll', place, true);
    window.addEventListener('resize', place);
    return () => {
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('keydown', escape);
      window.removeEventListener('scroll', place, true);
      window.removeEventListener('resize', place);
    };
  });

  // one bar: the actions, moving and size, with Delete set apart at the end
  const items = rows.flat();
  const groups = [
    ...rows.map((row) => row.filter((i) => i.id !== 'delete')),
    items.filter((i) => i.id === 'delete'),
  ].filter((g) => g.length);

  const button = ({ id, label, run, disabled, danger, on }) => {
    const Icon = ICONS[id];
    const show = () => !phone && setHint({ label, text: HINTS[id] });
    return (
      // the wrapper keeps the hover text working on a disabled button
      <span key={`${id}-${label}`} onMouseEnter={show} onMouseLeave={() => setHint(null)} className="inline-flex">
        <button
          type="button"
          aria-label={label}
          aria-description={HINTS[id]}
          aria-pressed={on}
          aria-expanded={id === 'crop' ? cropping : undefined}
          disabled={disabled}
          onFocus={show}
          onBlur={() => setHint(null)}
          onClick={id === 'crop' ? () => setCropping((v) => !v) : run}
          className={cn(
            'inline-flex items-center justify-center rounded-lg disabled:opacity-40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-velvet-purple',
            phone ? 'flex-col gap-1 min-w-[58px] min-h-[52px] px-1 text-[11px] font-bold' : 'w-10 h-10',
            on || (id === 'crop' && cropping) ? 'bg-velvet-purple text-white' : cn('hover:bg-velvet-page', danger && 'text-red-700')
          )}
        >
          <Icon className="w-[18px] h-[18px]" aria-hidden="true" />
          {phone && <span>{SHORT[id] || label}</span>}
        </button>
      </span>
    );
  };

  return createPortal(
    <div
      ref={box}
      role="dialog"
      aria-label={title}
      className={cn(
        'group fixed z-50 bg-white border border-velvet-line shadow-2xl',
        phone ? 'inset-x-0 bottom-0 rounded-t-2xl p-3 overflow-y-auto max-h-[70vh]' : 'rounded-2xl p-1.5 max-w-[calc(100vw-16px)]'
      )}
    >
      {phone && (
        <div className="flex items-center justify-between gap-3 mb-2">
          <p className="text-sm font-extrabold">{title}</p>
          <Btn size="sm" variant="outline" onClick={onClose}><X className="w-4 h-4" aria-hidden="true" /><span>Close</span></Btn>
        </div>
      )}
      <div className={phone ? 'divide-y divide-velvet-line' : 'flex flex-wrap items-center justify-center divide-x divide-velvet-line'}>
        {groups.map((g) => (
          <div key={g[0].id} className={cn('flex flex-wrap items-center', phone ? 'justify-around gap-1 py-1.5' : 'gap-0.5 px-1')}>
            {g.map(button)}
          </div>
        ))}
      </div>
      {!phone && hint && (
        <div role="tooltip" className="absolute left-1/2 -translate-x-1/2 top-full mt-1.5 group-data-[hint-up=1]:top-auto group-data-[hint-up=1]:bottom-full group-data-[hint-up=1]:mb-1.5 w-max max-w-[260px] rounded-lg bg-velvet-plum text-white text-xs px-3 py-1.5 pointer-events-none">
          <b className="block">{hint.label}</b>{hint.text}
        </div>
      )}
      <div>
        {cropping && (
          <div className="flex justify-center gap-2 pt-1" role="group" aria-label="Part to keep">
            {[['top', 'Top'], ['center', 'Centre'], ['bottom', 'Bottom']].map(([value, label]) => (
              <button key={value} type="button" aria-pressed={keepOf(url) === value} onClick={() => onKeep(value)} className="text-xs font-bold text-center">
                <img
                  src={cropUrl(`${url.split('#')[0]}#keep=${value}`, ratio, 240)}
                  alt=""
                  style={{ aspectRatio: ratio.replace(':', '/'), objectPosition: value }}
                  className={cn('w-24 object-cover rounded-lg mb-1 border-[3px]', keepOf(url) === value ? 'border-velvet-purple' : 'border-transparent')}
                />
                {label}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>,
    document.body
  );
}
