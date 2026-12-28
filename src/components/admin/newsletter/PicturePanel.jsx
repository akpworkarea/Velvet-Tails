// Controls for the clicked picture. With a mouse: a compact icon bar beside it, names on hover.
// Touch screens (no hover): one slim row of icons with words, at the bottom (a floating bar on tablets).
import React, { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Crop, Image, LayoutGrid, Move, PanelTop, RefreshCw, Scaling, Square, Trash2, X } from 'lucide-react';
import { cn } from '@/utils/cn';
import { cropUrl, keepOf } from '@/utils/newsletterFormat';

const ICONS = {
  crop: Crop, replace: RefreshCw, banner: PanelTop, group: LayoutGrid, delete: Trash2,
  left: ArrowLeft, right: ArrowRight, up: ArrowUp, down: ArrowDown, full: Image, half: Square, size: Scaling, move: Move,
};
const PHONE = '(max-width: 639px), (hover: none)'; // "touch layout": phones and tablets
const HINTS = {
  crop: 'Choose which part to keep', replace: 'Pick another picture in its place', banner: 'Move it to the top, full width',
  group: 'Move it down with the other pictures', delete: 'Remove it. Undo brings it back', size: 'Width and side', move: 'Change its place', left: 'Move it to the left',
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

export default function PicturePanel({ where, title, url, ratio, rows, startCropping = false, onKeep, onClose }) {
  const box = useRef(null);
  const [cropping, setCropping] = useState(startCropping);
  const [menu, setMenu] = useState(''); // touch: '', 'move' or 'size'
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

  // touch: scroll the picture into the space between the top bar and the panel
  useEffect(() => {
    if (!isPhone()) return undefined;
    let scroller = findPicture(where)?.parentElement;
    while (scroller && !(scroller.scrollHeight > scroller.clientHeight && /auto|scroll/.test(getComputedStyle(scroller).overflowY))) scroller = scroller.parentElement;
    const padded = scroller || document.body;
    const before = padded.style.paddingBottom;
    const reveal = () => {
      const picture = findPicture(where);
      if (!picture || !box.current) return;
      const free = box.current.getBoundingClientRect().top - 12;
      padded.style.paddingBottom = `${window.innerHeight - free}px`; // room to scroll, even at the end of the page
      const r = picture.getBoundingClientRect();
      if (r.top < 68 || r.bottom > free) {
        const centred = 68 + Math.max(0, (free - 68 - r.height) / 2);
        (scroller || document.scrollingElement).scrollBy({ top: r.top - centred, behavior: 'smooth' });
      }
    };
    const timers = [setTimeout(reveal, 50), setTimeout(reveal, 450)]; // again once the picture has loaded
    return () => {
      timers.forEach(clearTimeout);
      padded.style.paddingBottom = before;
    };
  }, [where.area, where.at, url, cropping, menu]); // eslint-disable-line react-hooks/exhaustive-deps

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

  // the actions, moving and size, with Delete set apart at the end
  const items = rows.flat();
  // touch: two sub-menus keep the row short enough to need no swiping
  const isSize = (i) => i.id === 'full' || i.id === 'half' || (where.area === 'text' && (i.id === 'left' || i.id === 'right'));
  const isMove = (i) => !isSize(i) && ['left', 'right', 'up', 'down', 'banner', 'group'].includes(i.id);
  const sizeItems = phone ? items.filter(isSize) : [];
  const moveItems = phone ? items.filter(isMove) : [];
  const remove = items.find((i) => i.id === 'delete');
  const opener = (id, label) => ({ id, label, run: () => { setMenu((m) => (m === id ? '' : id)); setCropping(false); } });
  const groups = phone
    ? [[...items.filter((i) => i.id === 'crop' || i.id === 'replace'), ...(moveItems.length ? [opener('move', 'Move')] : []), ...(sizeItems.length ? [opener('size', 'Size')] : [])]]
    : [...rows.map((row) => row.filter((i) => i.id !== 'delete')), items.filter((i) => i.id === 'delete')].filter((g) => g.length);
  const subItems = menu === 'move' ? moveItems : menu === 'size' ? sizeItems : [];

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
          aria-expanded={id === 'crop' ? cropping : id === 'size' || id === 'move' ? menu === id : undefined}
          disabled={disabled}
          onFocus={show}
          onBlur={() => setHint(null)}
          onClick={id === 'crop' ? () => { setCropping((v) => !v); setMenu(''); } : run}
          className={cn(
            'inline-flex items-center justify-center rounded-lg disabled:opacity-40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-velvet-purple',
            phone ? 'flex-col gap-1 min-w-[60px] min-h-[52px] px-1 text-[11px] font-bold shrink-0' : 'w-10 h-10',
            on || (id === 'crop' && cropping) || menu === id ? 'bg-velvet-purple text-white' : cn('hover:bg-velvet-page', danger && 'text-red-700')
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
        phone
          ? 'inset-x-0 bottom-0 rounded-t-2xl px-3 py-2 max-h-[60vh] overflow-y-auto sm:left-1/2 sm:right-auto sm:-translate-x-1/2 sm:bottom-4 sm:rounded-2xl sm:w-max sm:min-w-[380px] sm:max-w-[calc(100vw-32px)]'
          : 'rounded-2xl p-1.5 max-w-[calc(100vw-16px)]'
      )}
    >
      {phone && (
        <div className="flex items-center gap-2 mb-1">
          <img src={cropUrl(url, ratio === 'original' ? '' : ratio, 80)} alt="" className="w-9 h-9 rounded-md object-cover" />
          <p className="flex-1 min-w-0 truncate text-sm font-extrabold">{title}</p>
          {remove && (
            <button type="button" onClick={remove.run} className="min-w-[52px] min-h-[44px] mr-3 inline-flex flex-col items-center justify-center gap-0.5 rounded-lg text-[11px] font-bold text-red-700">
              <Trash2 className="w-[18px] h-[18px]" aria-hidden="true" />Delete
            </button>
          )}
          <button type="button" onClick={onClose} className="min-w-[52px] min-h-[44px] inline-flex flex-col items-center justify-center gap-0.5 rounded-lg text-[11px] font-bold border-l border-velvet-line pl-2">
            <X className="w-[18px] h-[18px]" aria-hidden="true" />Close
          </button>
        </div>
      )}
      <div className={cn('flex items-center divide-x divide-velvet-line', phone ? 'justify-around' : 'flex-wrap justify-center')}>
        {groups.map((g) => (
          <div key={g[0].id} className={cn('flex items-center', phone ? 'flex-1 justify-around' : 'flex-wrap gap-0.5 px-1')}>
            {g.map(button)}
          </div>
        ))}
      </div>
      {phone && subItems.length > 0 && (
        <div className="flex flex-wrap justify-center gap-1 pt-1 mt-1 border-t border-velvet-line">{subItems.map(button)}</div>
      )}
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
