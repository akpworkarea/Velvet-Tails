// Desktop sticky Tag Shop sidebar wrapper around FilterPanel; props: FilterPanel props.
import React from 'react';
import FilterPanel from './FilterPanel';

export default function FilterSidebar(props) {
  return (
    <aside
      aria-label="Product filters"
      className="bg-white border-3 border-velvet-plum rounded-card shadow-sticker p-5 lg:sticky lg:top-24"
    >
      <FilterPanel {...props} />
    </aside>
  );
}
