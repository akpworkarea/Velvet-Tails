import React from 'react';
import { optimizeCloudinaryUrl } from '@/utils/cloudinary.js';

const FALLBACK = '/logo/215344079_padded_logo.png';
const big = (u) => (u ? optimizeCloudinaryUrl(u, 900) : FALLBACK);
const thumb = (u) => (u ? optimizeCloudinaryUrl(u, 160) : FALLBACK);

export default function Gallery({ images = [], index, onSelect, alt, badge, children }) {
  const list = images.length ? images : [{ url: null }];
  const current = list[Math.min(index, list.length - 1)];
  return (
    <div className="space-y-4">
      <div className="relative aspect-square rounded-3xl overflow-hidden bg-velvet-lavender border border-velvet-line shadow-card">
        <img src={big(current.url)} alt={alt} className="w-full h-full object-cover" onError={(e) => { e.currentTarget.src = FALLBACK; e.currentTarget.className = 'w-full h-full object-contain p-12 opacity-60'; }} />
        {badge && <span className="absolute top-4 left-4 px-3 py-1 rounded-full bg-velvet-purple text-white text-[10px] font-bold uppercase tracking-wider shadow-sm">{badge}</span>}
        {children}
      </div>
      {list.length > 1 && (
        <ul className="flex gap-3 overflow-x-auto no-scrollbar pb-1" aria-label="Product images">
          {list.map((img, i) => (
            <li key={img.publicId || i} className="shrink-0">
              <button
                type="button"
                onClick={() => onSelect(i)}
                aria-label={`Show image ${i + 1}`}
                aria-current={i === index}
                className={`w-16 h-16 sm:w-20 sm:h-20 rounded-xl overflow-hidden border-2 transition-colors ${i === index ? 'border-velvet-purple' : 'border-velvet-line hover:border-velvet-purple/50'}`}
              >
                <img src={thumb(img.url)} alt="" className="w-full h-full object-cover" loading="lazy" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
