// Banner and picture group. Clicking a picture opens its controls (PicturePanel).
import React, { useState } from 'react';
import { ImagePlus } from 'lucide-react';
import { Btn } from '../ui/kit';
import { cn } from '@/utils/cn';
import { cropUrl, keepOf } from '@/utils/newsletterFormat';

const INDEX = 'text/x-picture';
const LAYOUTS = [['stack', 'Stacked', [[6]]], ['two', 'Two per row', [[3, 3]]], ['three', 'Three per row', [[2, 2, 2]]], ['onetwo', 'One + two', [[4, 2], [4, 2]]]];

export default function ImageField({ banner, shape, images, layout, room, progress, selected, onSelect, onAdd, onDropFiles, onMove, onChange }) {
  const [over, setOver] = useState('');
  const busy = !!progress;
  const drop = (e, area, at) => {
    e.preventDefault();
    e.stopPropagation();
    setOver('');
    if (busy) return;
    const from = e.dataTransfer.getData(INDEX);
    if (from) onMove(JSON.parse(from), { area, at });
    else if (e.dataTransfer.files.length) onDropFiles([...e.dataTransfer.files], area);
  };
  const zone = (area) => ({
    onDragOver: (e) => { e.preventDefault(); setOver(area); },
    onDragLeave: () => setOver(''),
    onDrop: (e) => drop(e, area),
  });
  const drag = (area, at) => ({
    draggable: true,
    onDragStart: (e) => e.dataTransfer.setData(INDEX, JSON.stringify({ area, at })),
    onDrop: (e) => drop(e, area, at),
  });
  // the whole picture is the button
  const pick = (area, at, label, img) => (
    <button
      type="button"
      data-pic={`${area}-${at}`}
      aria-label={`Edit ${label}`}
      aria-expanded={selected?.area === area && selected.at === at}
      title="Click to edit"
      onClick={() => onSelect({ area, at })}
      className={cn('block w-full rounded-lg cursor-pointer hover:outline hover:outline-2 hover:outline-velvet-purple', selected?.area === area && selected.at === at && 'outline outline-[3px] outline-velvet-purple')}
    >
      {img}
    </button>
  );
  const addBox = (area, label, className) => (
    <button
      type="button"
      disabled={busy || room < 1}
      onClick={() => onAdd(area)}
      className={cn('w-full rounded-console border-2 border-dashed border-velvet-line bg-white text-xs text-velvet-muted flex flex-col items-center justify-center gap-1.5 p-2 disabled:opacity-50', className)}
    >
      <ImagePlus className="w-6 h-6" aria-hidden="true" />
      {label}
    </button>
  );

  return (
    <div className="space-y-4">
      <div data-area="banner" {...zone('banner')} className={cn('rounded-console', over === 'banner' && 'outline outline-2 outline-velvet-purple')}>
        <p className="text-xs font-extrabold mb-1.5">Banner (optional, always at the top)</p>
        {banner ? (
          <>
            <div {...drag('banner', 0)}>
              {pick('banner', 0, 'banner', (
                <img
                  src={cropUrl(banner, shape === 'original' ? '' : shape)}
                  alt="Banner"
                  draggable={false}
                  style={shape === 'original' ? undefined : { aspectRatio: shape.replace(':', '/'), objectPosition: keepOf(banner) }}
                  className="w-full object-cover rounded-lg"
                />
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-1.5 mt-2">
              <span className="text-xs">Shape</span>
              {[['2:1', '2:1'], ['3:1', '3:1'], ['original', 'Original']].map(([value, label]) => (
                <Btn key={value} size="sm" variant={shape === value ? 'primary' : 'outline'} aria-pressed={shape === value} onClick={() => onChange({ bannerShape: value })}>{label}</Btn>
              ))}
            </div>
          </>
        ) : addBox('banner', 'Add banner (1200 × 600 looks best)', 'min-h-[90px]')}
      </div>

      <div data-area="group" {...zone('group')} className={cn('rounded-console', over === 'group' && 'outline outline-2 outline-velvet-purple')}>
        <p className="text-xs font-extrabold mb-1.5">Picture group (above the text){images.length > 0 && <span className="font-normal text-velvet-muted"> · click a picture to edit it</span>}</p>
        {images.length > 1 && (
          <div className="flex flex-wrap gap-1.5 mb-2">
            {LAYOUTS.map(([value, label, rows]) => (
              <Btn key={value} size="sm" variant={layout === value ? 'primary' : 'outline'} aria-pressed={layout === value} aria-label={label} title={label} onClick={() => onChange({ imageLayout: value })}>
                <span aria-hidden="true" className="flex flex-col gap-0.5 w-5">
                  {rows.map((cells, r) => (
                    <span key={r} className="flex gap-0.5">{cells.map((w, i) => <span key={i} style={{ flex: w }} className="h-1.5 bg-current rounded-[1px]" />)}</span>
                  ))}
                </span>
                <span className="hidden sm:inline">{label}</span>
              </Btn>
            ))}
          </div>
        )}
        <ul className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {images.map((url, i) => (
            <li key={`${url}-${i}`} {...drag('group', i)} className={cn('p-1.5 rounded-console border bg-white cursor-move', selected?.area === 'group' && selected.at === i ? 'border-velvet-purple' : 'border-velvet-line')}>
              {pick('group', i, `picture ${i + 1}`, (
                <img src={cropUrl(url, '1:1', 300)} alt={`Picture ${i + 1}`} draggable={false} style={{ objectPosition: keepOf(url) }} className="w-full aspect-square object-cover rounded-lg" />
              ))}
            </li>
          ))}
          <li className={images.length ? '' : 'col-span-full'}>{addBox('group', 'Add pictures or drop here', 'h-full min-h-[110px]')}</li>
        </ul>
      </div>
      {progress && (
        <div role="status" className="text-xs">
          Uploading {progress.n} of {progress.total}… {progress.percent}%
          <div className="h-1.5 mt-1 rounded bg-velvet-line"><div className="h-1.5 rounded bg-velvet-purple" style={{ width: `${progress.percent}%` }} /></div>
        </div>
      )}
    </div>
  );
}
