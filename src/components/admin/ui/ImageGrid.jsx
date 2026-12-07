// 3-column square image gallery uploader with 24px plum-bordered remove buttons and dashed Add tile; props: { existing = [], files = [], max = 5, accept, onAddFiles, onRemoveExisting, onRemoveFile, removedCount = 0, className = '' }.
import React from 'react';
import { UploadCloud, X } from 'lucide-react';
import { cn } from '@/utils/cn';

export default function ImageGrid({
  existing = [],
  files = [],
  max = 5,
  accept,
  onAddFiles,
  onRemoveExisting,
  onRemoveFile,
  removedCount = 0,
  className = '',
}) {
  const total = existing.length + files.length;

  return (
    <div>
      <div className={cn('grid grid-cols-3 gap-3', className)}>
        {existing.map((im) => (
          <div
            key={im.publicId}
            className="relative aspect-square rounded-console-md overflow-hidden border border-velvet-lavender-deep bg-velvet-lavender"
          >
            <img src={im.url} alt="" className="w-full h-full object-cover" />
            <button
              type="button"
              aria-label="Remove image"
              onClick={() => onRemoveExisting?.(im.publicId)}
              className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-white border border-velvet-plum text-velvet-plum hover:bg-velvet-lavender flex items-center justify-center shadow-console transition-colors duration-fast focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-velvet-purple"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        ))}

        {files.map((item, i) => (
          <div
            key={item.url}
            className="relative aspect-square rounded-console-md overflow-hidden border-2 border-velvet-purple bg-velvet-lavender"
          >
            <img src={item.url} alt="" className="w-full h-full object-cover" />
            <span className="absolute bottom-1 left-1 px-1.5 py-0.5 rounded bg-velvet-purple text-white text-[9.5px] font-extrabold uppercase tracking-wider leading-none">
              NEW
            </span>
            <button
              type="button"
              aria-label="Remove new image"
              onClick={() => onRemoveFile?.(i, item)}
              className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-white border border-velvet-plum text-velvet-plum hover:bg-velvet-lavender flex items-center justify-center shadow-console transition-colors duration-fast focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-velvet-purple"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        ))}

        {total < max && (
          <label className="aspect-square rounded-console-md border-2 border-dashed border-velvet-lavender-deep hover:border-velvet-purple bg-velvet-lavender/40 hover:bg-velvet-lavender text-velvet-muted hover:text-velvet-purple flex flex-col items-center justify-center gap-1.5 cursor-pointer text-xs font-extrabold transition-colors duration-fast focus-within:border-velvet-purple focus-within:ring-2 focus-within:ring-velvet-purple/20">
            <UploadCloud className="w-5 h-5" aria-hidden="true" />
            <span>Add</span>
            <input
              type="file"
              accept={accept}
              multiple
              className="sr-only"
              onChange={(e) => {
                onAddFiles?.(e.target.files);
                e.target.value = '';
              }}
            />
          </label>
        )}
      </div>

      {removedCount > 0 && (
        <p className="mt-3 bg-velvet-lavender border border-dashed border-velvet-purple text-velvet-plum text-xs font-semibold rounded-console px-3 py-2">
          {removedCount} image(s) will be deleted when you save.
        </p>
      )}
    </div>
  );
}
