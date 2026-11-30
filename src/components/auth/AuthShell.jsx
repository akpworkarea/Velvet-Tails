// Shared Tag Shop layout for sign in, register, and password recovery; props: { eyebrow, title, accent, subtitle, footer, children }.
import React from 'react';
import BrandPanel from './BrandPanel';
import AuthHeader from './AuthHeader';

export default function AuthShell({ eyebrow, title, accent, subtitle, children, footer }) {
  return (
    <div className="bg-velvet-page px-4 sm:px-6 lg:px-8 py-6 md:py-10 lg:py-14 font-body text-velvet-ink">
      <div className="w-full max-w-[640px] lg:max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-5 bg-white border-3 border-velvet-plum rounded-[28px] md:rounded-[36px] shadow-sticker-sm md:shadow-sticker lg:shadow-sticker-lg overflow-hidden">
        <BrandPanel />

        <div className="lg:col-span-3 px-5 py-7 md:px-9 md:py-10 lg:px-10 lg:py-12 space-y-6">
          <AuthHeader eyebrow={eyebrow} title={title} accent={accent} subtitle={subtitle} />

          {children}

          {footer && (
            <div className="pt-5 border-t-2 border-dashed border-velvet-lavender-deep text-center lg:text-left text-sm text-velvet-muted">
              {footer}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
