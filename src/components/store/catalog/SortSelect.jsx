import React from 'react';
import { SORTS } from '@/utils/catalogParams';

export default function SortSelect({ value, onChange, showRelevance = false, className = '' }) {
  const options = showRelevance ? [{ value: 'relevance', label: 'Most relevant' }, ...SORTS] : SORTS;
  return (
    <div className={`flex items-center gap-2 font-body text-xs ${className}`}>
      <label htmlFor="sort-select" className="text-velvet-muted hidden sm:inline">Sort by:</label>
      <select
        id="sort-select"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="bg-white border border-velvet-line rounded-lg px-3 py-2 text-xs font-semibold text-velvet-ink focus:outline-none focus:border-velvet-purple cursor-pointer"
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </div>
  );
}
