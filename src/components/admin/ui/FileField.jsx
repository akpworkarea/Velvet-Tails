// Dashed lavender file picker with 56px preview thumbnail, keyboard focus-within ring, and optional remove toggle; props: { label, file, currentUrl, removed = false, onToggleRemove, removeLabel = 'Remove current image', accept = 'image/*', hint, onFileChange, className = '' }.
import React, { useEffect, useRef, useState } from 'react';
import { UploadCloud } from 'lucide-react';
import Toggle from './Toggle';

export default function FileField({
  label,
  file = null,
  currentUrl = '',
  removed = false,
  onToggleRemove,
  removeLabel = 'Remove current image',
  accept = 'image/*',
  hint = '',
  onFileChange,
  className = '',
}) {
  const [preview, setPreview] = useState('');
  const previewRef = useRef('');

  useEffect(() => {
    return () => {
      if (previewRef.current) URL.revokeObjectURL(previewRef.current);
    };
  }, []);

  const handleChange = (e) => {
    const nextFile = e.target.files?.[0] || null;
    if (previewRef.current) {
      URL.revokeObjectURL(previewRef.current);
      previewRef.current = '';
    }
    if (nextFile && nextFile.type?.startsWith('image/')) {
      const nextUrl = URL.createObjectURL(nextFile);
      previewRef.current = nextUrl;
      setPreview(nextUrl);
    } else {
      setPreview('');
    }
    onFileChange?.(nextFile);
  };

  const shownUrl = (file && preview) || (!removed && currentUrl) || '';

  return (
    <div className={className}>
      {label && (
        <span className="block text-[12.5px] font-extrabold text-velvet-plum mb-1.5">
          {label}
        </span>
      )}

      <label className="flex items-center gap-3.5 p-3.5 rounded-console-md border-2 border-dashed border-velvet-lavender-deep hover:border-velvet-purple bg-velvet-lavender/40 hover:bg-velvet-lavender cursor-pointer transition-colors duration-fast focus-within:border-velvet-purple focus-within:ring-2 focus-within:ring-velvet-purple/20">
        {shownUrl ? (
          <img
            src={shownUrl}
            alt=""
            className="w-14 h-14 rounded-console border border-velvet-line object-cover bg-white shrink-0"
          />
        ) : (
          <span
            aria-hidden="true"
            className="w-14 h-14 rounded-console border border-velvet-line bg-white text-velvet-purple flex items-center justify-center shrink-0"
          >
            <UploadCloud className="w-5 h-5" />
          </span>
        )}

        <span className="min-w-0 flex-1">
          <span className="block text-[13px] font-extrabold text-velvet-plum truncate">
            {file ? file.name : currentUrl && !removed ? 'Replace image' : 'Choose image'}
          </span>
          {hint && <span className="block text-xs text-velvet-muted mt-0.5">{hint}</span>}
        </span>

        <input
          type="file"
          accept={accept}
          onChange={handleChange}
          className="sr-only"
        />
      </label>

      {currentUrl && onToggleRemove && (
        <div className="mt-2.5">
          <Toggle checked={removed} onChange={onToggleRemove} label={removeLabel} />
        </div>
      )}
    </div>
  );
}
