// Customer review sticker card with rating stars, verified buyer pill, and pet metadata; props: { review }.
import React from 'react';
import { BadgeCheck } from 'lucide-react';
import { formatDate } from '@/utils/formatters';
import StickerCard from '../../ui/StickerCard';
import Stars from './Stars';

export default function ReviewCard({ review: r }) {
  return (
    <StickerCard
      as="li"
      fill="white"
      shadow="sm"
      className="p-5 md:p-6 lg:p-[26px] space-y-3"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Stars value={r.rating} />
        {r.verified && (
          <span className="inline-flex items-center gap-1 px-3 py-0.5 rounded-full bg-velvet-lavender-deep border-2 border-velvet-plum text-xs font-extrabold uppercase tracking-wider text-velvet-plum">
            <BadgeCheck className="w-3.5 h-3.5 text-velvet-gold-ink" />
            Verified buyer
          </span>
        )}
      </div>

      {r.title && (
        <h4 className="font-display font-semibold text-lg text-velvet-plum">{r.title}</h4>
      )}

      <p className="text-sm md:text-base text-velvet-muted leading-relaxed whitespace-pre-line">
        {r.body}
      </p>

      <div className="flex items-center gap-3 pt-3 border-t-2 border-dashed border-velvet-lavender-deep">
        <span className="w-10 h-10 rounded-full border-2 border-velvet-plum bg-velvet-golden text-velvet-plum flex items-center justify-center font-extrabold text-xs shrink-0">
          {r.initials}
        </span>
        <div className="min-w-0 text-xs">
          <p className="font-bold text-sm text-velvet-plum">{r.name}</p>
          <p className="text-xs text-velvet-muted truncate">
            {[r.petName, r.petBreed, r.variantLabel].filter(Boolean).join(' · ')}
          </p>
        </div>
        <span className="ml-auto text-xs font-semibold text-velvet-muted shrink-0">
          {formatDate(r.createdAt)}
        </span>
      </div>
    </StickerCard>
  );
}
