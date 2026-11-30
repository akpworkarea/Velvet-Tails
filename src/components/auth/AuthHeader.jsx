// Auth card header with eyebrow, Fredoka H1, gold highlighter accent, and subtitle; props: { eyebrow, title, accent, subtitle }.
import React from 'react';

export default function AuthHeader({ eyebrow, title, accent, subtitle }) {
  return (
    <div className="text-center lg:text-left space-y-2.5">
      {eyebrow && (
        <span className="block font-body text-xs font-extrabold uppercase tracking-[0.14em] text-velvet-gold-ink">
          {eyebrow}
        </span>
      )}
      <h1 className="font-display font-bold text-[28px] md:text-[34px] lg:text-[38px] leading-[1.1] text-velvet-plum">
        {title}
        {accent && (
          <>
            {' '}
            <span className="inline-block bg-velvet-golden text-velvet-plum px-3 py-0.5 rounded-2xl border-2 border-velvet-plum -rotate-2">
              {accent}
            </span>
          </>
        )}
      </h1>
      {subtitle && (
        <p className="text-sm md:text-base text-velvet-muted leading-relaxed">{subtitle}</p>
      )}
    </div>
  );
}
