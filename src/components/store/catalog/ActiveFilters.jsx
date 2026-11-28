// Horizontal removable active-filter chips row; props: { filters, facets, setFilters, clearAllFilters, hide = [], className = '' }.
import React from 'react';
import { X } from 'lucide-react';
import { formatPrice } from '@/utils/formatters';
import { cn } from '@/utils/cn';
import { recipes } from '@/theme/recipes';

const BADGE_LABEL = { bestseller: 'Bestsellers', new: 'New arrivals', sale: 'On sale', featured: 'Featured' };
const AVAIL_LABEL = { in_stock: 'In stock', out_of_stock: 'Sold out', waitlist: 'Sold out' };

const nameFromFacet = (facets, key, slug) =>
  facets?.[key]?.find?.((f) => f.slug === slug || f.id === slug)?.name || slug.replace(/-/g, ' ');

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
    <div
      className={cn(
        'flex items-center gap-2 overflow-x-auto no-scrollbar -mx-4 px-4 md:mx-0 md:px-0 md:flex-wrap font-body text-xs',
        className
      )}
    >
      <span className="text-velvet-plum font-bold uppercase tracking-wider shrink-0">Active:</span>
      {chips.map((chip) => (
        <button
          key={chip.id}
          type="button"
          onClick={() => setFilters(chip.patch)}
          aria-label={`Remove filter: ${chip.label}`}
          className={cn(
            'inline-flex items-center gap-1.5 pl-3 pr-2.5 min-h-[36px] rounded-full border-2 border-velvet-plum bg-white text-velvet-plum hover:bg-velvet-lavender font-bold capitalize whitespace-nowrap shrink-0 transition-colors duration-fast',
            recipes.focusRing
          )}
        >
          <span>{chip.label}</span>
          <X className="w-3.5 h-3.5 shrink-0" />
        </button>
      ))}
      <button
        type="button"
        onClick={clearAllFilters}
        className={cn(
          'text-velvet-purple hover:text-velvet-purple-dark underline font-extrabold uppercase tracking-wider px-2 min-h-[36px] shrink-0 rounded-full',
          recipes.focusRing
        )}
      >
        Clear all
      </button>
    </div>
  );
}
