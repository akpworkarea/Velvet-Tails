// Account greeting header with initials disc and first-name welcome; props: { user }.
import React from 'react';
import { initialsOf } from '@/utils/formatters';
import { recipes } from '@/theme/recipes';

export default function AccountHeader({ user }) {
  const firstName = user?.name?.split(' ')[0] || '';

  return (
    <div className="flex items-center gap-4 mb-6 md:mb-8">
      <span
        aria-hidden="true"
        className="w-12 h-12 md:w-14 md:h-14 rounded-full bg-velvet-purple text-white border-3 border-velvet-plum shadow-sticker-sm flex items-center justify-center font-display font-bold text-lg md:text-xl shrink-0"
      >
        {initialsOf(user?.name)}
      </span>
      <div className="min-w-0">
        <p className={recipes.eyebrow}>My atelier</p>
        <h1 className="font-display font-semibold text-[26px] md:text-[34px] leading-tight text-velvet-plum truncate">
          Hello, {firstName}
        </h1>
      </div>
    </div>
  );
}
