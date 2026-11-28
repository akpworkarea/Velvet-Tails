// src/components/store/catalog/GridToggle.jsx
import React from 'react';
import { LayoutGrid, List } from 'lucide-react';

export default function GridToggle({ isListView, onToggle, className = '' }) {
  return (
    <div className={`flex items-center border border-velvet-line rounded-lg overflow-hidden bg-white ${className}`}>
      <button
        type="button"
        onClick={() => onToggle(false)}
        className={`p-2 transition-colors ${
          !isListView ? 'bg-velvet-lavender text-velvet-purple' : 'text-velvet-muted hover:text-velvet-ink'
        }`}
        aria-label="Grid view"
      >
        <LayoutGrid className="w-4 h-4" />
      </button>
      <button
        type="button"
        onClick={() => onToggle(true)}
        className={`p-2 transition-colors ${
          isListView ? 'bg-velvet-lavender text-velvet-purple' : 'text-velvet-muted hover:text-velvet-ink'
        }`}
        aria-label="List view"
      >
        <List className="w-4 h-4" />
      </button>
    </div>
  );
}
