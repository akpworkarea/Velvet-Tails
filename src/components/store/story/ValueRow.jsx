// Alternating value row for Our Story; props: { num, title, desc, image, reverse = false }.
import React from 'react';
import ImageFrame from '../ui/ImageFrame';
import { cn } from '@/utils/cn';

export default function ValueRow({ num, title, desc, image, reverse = false }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-12 gap-6 md:gap-9 lg:gap-14 items-center">
      <div className={cn('md:col-span-6', reverse && 'lg:order-2')}>
        <ImageFrame
          src={image}
          alt={title}
          aspect="16/10"
          radius="lg"
          outlined
          className="w-full rounded-[32px] shadow-sticker-sm md:shadow-sticker"
        />
      </div>

      <div className={cn('md:col-span-6 space-y-3', reverse && 'lg:order-1')}>
        <span
          aria-hidden="true"
          className="block font-display font-bold text-[56px] leading-none text-velvet-golden [-webkit-text-stroke:2px_theme(colors.velvet-plum)] select-none"
        >
          {num}
        </span>
        <h3 className="font-display font-semibold text-2xl sm:text-3xl text-velvet-plum leading-tight">
          {title}
        </h3>
        <p className="text-sm md:text-base text-velvet-muted leading-relaxed">
          {desc}
        </p>
      </div>
    </div>
  );
}
