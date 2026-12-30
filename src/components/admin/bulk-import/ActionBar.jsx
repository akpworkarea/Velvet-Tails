// Buttons that stay at the bottom of the screen while the list scrolls.
import React from 'react';

export default function ActionBar({ children }) {
  return (
    <div
      className="sticky bottom-0 z-30 -mx-4 md:-mx-6 lg:-mx-8 xl:-mx-10 mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-velvet-line bg-white px-4 md:px-6 lg:px-8 xl:px-10 pt-3"
      style={{ paddingBottom: 'calc(0.75rem + env(safe-area-inset-bottom, 0px))' }}
    >
      {children}
    </div>
  );
}
