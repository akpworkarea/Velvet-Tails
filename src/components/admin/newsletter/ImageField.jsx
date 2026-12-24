// Up to six pictures: add several, drag or use the arrows to reorder, tap one to replace it, pick a layout.
import React, { useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ImagePlus, X } from 'lucide-react';
import { Btn } from '../ui/kit';
import { toast } from '@/utils/toast';
import { cn } from '@/utils/cn';

export const MAX_IMAGES = 6;
const INDEX = 'text/x-image-index';

export default function ImageField({ images, layout, banner, uploading, onFiles, onChange }) {
  const input = useRef(null);
  const replacing = useRef(null);
  const [over, setOver] = useState(false);

  const take = (files, replaceAt) => {
    const pictures = [...files].filter((f) => f.type.startsWith('image/'));
    if (files.length && !pictures.length) return toast.error('Choose a picture file');
    const room = replaceAt == null ? MAX_IMAGES - images.length : 1;
    if (pictures.length > room) toast.error(`Up to ${MAX_IMAGES} images`);
    if (pictures.length && room > 0) onFiles(pictures.slice(0, room), replaceAt);
  };
  const choose = (at) => { replacing.current = at; input.current.click(); };
  const move = (from, to) => {
    if (to < 0 || to >= images.length || from === to) return;
    const next = [...images];
    next.splice(to, 0, ...next.splice(from, 1));
    onChange({ images: next });
  };
  const drop = (e, at) => {
    e.preventDefault();
    e.stopPropagation();
    setOver(false);
    if (uploading) return;
    const from = e.dataTransfer.getData(INDEX);
    if (from !== '') move(Number(from), at ?? images.length - 1);
    else take(e.dataTransfer.files);
  };
  const icon = (label, Icon, onClick, disabled) => (
    <Btn variant="outline" size="sm" aria-label={label} title={label} onClick={onClick} disabled={disabled}>
      <Icon className="w-4 h-4" aria-hidden="true" />
    </Btn>
  );

  return (
    <div>
      <p className="text-xs font-extrabold mb-1.5">Images ({images.length} of {MAX_IMAGES})</p>
      <ul
        onDragOver={(e) => { e.preventDefault(); setOver(true); }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => drop(e)}
        className={cn('grid grid-cols-2 sm:grid-cols-4 gap-2 rounded-console', over && 'outline-2 outline-dashed outline-velvet-purple')}
      >
        {images.map((url, i) => (
          <li
            key={`${url}-${i}`}
            draggable
            onDragStart={(e) => e.dataTransfer.setData(INDEX, String(i))}
            onDrop={(e) => drop(e, i)}
            className="p-1.5 rounded-console border border-velvet-line bg-white cursor-move"
          >
            <button type="button" className="block w-full" title="Replace this image" aria-label={`Replace image ${i + 1}`} disabled={uploading} onClick={() => choose(i)}>
              <img src={url} alt={`Newsletter ${i + 1}`} draggable={false} className="w-full h-20 object-cover rounded-lg" />
            </button>
            <div className="flex justify-center gap-1 mt-1.5">
              {icon(`Move image ${i + 1} earlier`, ArrowLeft, () => move(i, i - 1), i === 0 || uploading)}
              {icon(`Move image ${i + 1} later`, ArrowRight, () => move(i, i + 1), i === images.length - 1 || uploading)}
              {icon(`Remove image ${i + 1}`, X, () => onChange({ images: images.filter((_, n) => n !== i) }), uploading)}
            </div>
          </li>
        ))}
        {images.length < MAX_IMAGES && (
          <li className={images.length ? '' : 'col-span-full'}>
            <button
              type="button"
              disabled={uploading}
              onClick={() => choose(null)}
              className="w-full h-full min-h-[120px] rounded-console border-2 border-dashed border-velvet-line bg-white text-xs text-velvet-muted flex flex-col items-center justify-center gap-1.5 p-2"
            >
              <ImagePlus className="w-6 h-6" aria-hidden="true" />
              {uploading ? 'Uploading…' : 'Add images or drop here'}
            </button>
          </li>
        )}
      </ul>
      <input
        ref={input}
        type="file"
        accept="image/*"
        multiple
        hidden
        aria-label="Upload image"
        onChange={(e) => { take(e.target.files, replacing.current); e.target.value = ''; }}
      />
      {images.length > 1 && (
        <div className="flex flex-wrap items-center gap-1.5 mt-2">
          <span className="text-xs">Layout</span>
          {[['stack', 'One below another'], ['grid', 'Two per row']].map(([value, label]) => (
            <Btn key={value} size="sm" variant={layout === value ? 'primary' : 'outline'} aria-pressed={layout === value} onClick={() => onChange({ imageLayout: value })}>
              {label}
            </Btn>
          ))}
          {layout === 'grid' && (
            <label className="flex items-center gap-1.5 text-xs font-bold min-h-[44px]">
              <input type="checkbox" checked={banner} onChange={(e) => onChange({ imageBanner: e.target.checked })} />
              First image as banner
            </label>
          )}
        </div>
      )}
    </div>
  );
}
