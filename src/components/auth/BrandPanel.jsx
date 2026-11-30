// Desktop plum brand panel inside AuthShell with gold highlighter headline, decorative hanging tag illustration, and AuthPerks; no props.
import React from 'react';
import ImageFrame from '@/components/store/ui/ImageFrame';
import AuthPerks from './AuthPerks';

export default function BrandPanel() {
  return (
    <aside className="hidden lg:flex lg:col-span-2 flex-col justify-between gap-8 px-10 py-11 bg-velvet-plum text-white">
      <div aria-hidden="true" className="space-y-2.5">
        <span className="block font-body text-xs font-extrabold uppercase tracking-[0.14em] text-velvet-golden">
          The Velvet Tails
        </span>
        <h2 className="font-display font-bold text-[38px] leading-[1.08] text-white">
          Where paws{' '}
          <span className="inline-block bg-velvet-golden text-velvet-plum px-3 py-0.5 rounded-2xl border-2 border-velvet-plum -rotate-2">
            meet plush.
          </span>
        </h2>
      </div>

      <div aria-hidden="true" className="flex justify-end pr-2">
        <div className="w-[150px] bg-white border-3 border-velvet-golden rounded-[34px] rotate-6 px-3.5 pb-4 pt-3">
          <span className="block w-5 h-5 mx-auto mb-2.5 rounded-full bg-velvet-plum border-2 border-velvet-golden" />
          <ImageFrame aspect="square" radius="md" className="w-full" />
        </div>
      </div>

      <AuthPerks />
    </aside>
  );
}
