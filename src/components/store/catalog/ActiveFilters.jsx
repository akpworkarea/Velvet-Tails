// src/components/store/catalog/ActiveFilters.jsx
import React from 'react';
import { X } from 'lucide-react';
import { formatPrice } from '@/utils/formatters';

const BADGE_LABEL = { bestseller: 'Bestsellers', new: 'New arrivals', sale: 'On sale', featured: 'Featured' };
const AVAIL_LABEL = { in_stock: 'In stock', out_of_stock: 'Sold out', waitlist: 'Sold out' };

const nameFromFacet = (facets, key, slug) => facets?.[key]?.find?.((f) => f.slug === slug || f.id === slug)?.name || slug.replace(/-/g, ' ');

/** One removable chip per active filter. `hide` lists keys locked by the page. */
export default function ActiveFilters({ filters, facets, setFilters, clearAllFilters, hide = [], className = '' }) {
  const chips = [];
  const add = (key, label, patch) => !hide.includes(key) && chips.push({ id: `${key}:${label}`, label, patch });
  const without = (key, v) => ({ [key]: filters[key].filter((x) => x !== v) });

  filters.pet.forEach((v) => add('pet', nameFromFacet(facets, 'petType', v), without('pet', v)));
  filters.category.forEach((v) => add('category', nameFromFacet(facets, 'category', v), without('category', v)));
  filters.subcategory.forEach((v) => add('subcategory', nameFromFacet(facets, 'subcategory', v), without('subcategory', v)));
  if (filters.group) add('group', filters.group, { group: '' });
  if (filters.q) add('q', `“${filters.q}”`, { q: '' });
  filters.lifeStage.forEach((v) => add('lifeStage', v, without('lifeStage', v)));
  filters.size.forEach((v) => add('size', `Size ${v}`, without('size', v)));
  filters.material.forEach((v) => add('material', v, without('material', v)));
  filters.color.forEach((v) => add('color', v, without('color', v)));
  filters.badge.forEach((v) => add('badge', BADGE_LABEL[v] || v, without('badge', v)));
  filters.availability.forEach((v) => add('availability', AVAIL_LABEL[v] || v, without('availability', v)));
  if (filters.minPrice !== null || filters.maxPrice !== null) {
    const lo = filters.minPrice !== null ? formatPrice(filters.minPrice) : 'Any';
    const hi = filters.maxPrice !== null ? formatPrice(filters.maxPrice) : 'Any';
    add('price', `${lo} – ${hi}`, { minPrice: null, maxPrice: null });
  }

  if (!chips.length) return null;

  return (
    <div className={`flex flex-wrap items-center gap-2 font-body text-xs ${className}`}>
      <span className="text-velvet-muted">Active:</span>
      {chips.map((chip) => (
        <button
          key={chip.id}
          type="button"
          onClick={() => setFilters(chip.patch)}
          className="inline-flex items-center gap-1.5 pl-3 pr-2 py-1 rounded-full bg-velvet-lavender text-velvet-ink hover:bg-velvet-lavender-deep capitalize"
          aria-label={`Remove filter ${chip.label}`}
        >
          <span>{chip.label}</span>
          <X className="w-3 h-3" />
        </button>
      ))}
      <button type="button" onClick={clearAllFilters} className="text-velvet-purple hover:underline font-semibold ml-1">
        Reset All
      </button>
    </div>
  );
}
