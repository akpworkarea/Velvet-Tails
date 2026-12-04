// Admin page header with gold-ink eyebrow, Fredoka heading, muted subtitle, and responsive actions slot; props: { eyebrow = 'Admin', title, accent, actions, children }.
import React from 'react';

export default function PageHeader({ eyebrow = 'Admin', title, accent, actions, children }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
      <div className="min-w-0">
        {eyebrow && (
          <p className="text-[11px] font-extrabold uppercase tracking-[0.12em] text-velvet-gold-ink mb-1">
            {eyebrow}
          </p>
        )}
        <h1 className="font-display font-semibold text-2xl md:text-[28px] lg:text-[30px] leading-tight text-velvet-plum">
          {title}
          {accent ? (
            <>
              {' '}
              <span className="text-velvet-purple">{accent}</span>
            </>
          ) : null}
        </h1>
        {children && <p className="text-[13px] text-velvet-muted mt-1">{children}</p>}
      </div>
      {actions && (
        <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2 shrink-0 [&>*]:w-full [&>*]:sm:w-auto">
          {actions}
        </div>
      )}
    </div>
  );
}
