// Desktop wrapper. Visibility is decided by the parent column (`hidden lg:block`).
import React from 'react';
import FilterPanel from './FilterPanel';

export default function FilterSidebar(props) {
  return (
    <aside aria-label="Product filters" className="bg-white rounded-2xl border border-velvet-line shadow-card p-5 lg:sticky lg:top-24">
      <FilterPanel {...props} />
    </aside>
  );
}
