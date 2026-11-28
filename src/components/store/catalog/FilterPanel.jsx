// Shared facet-driven filter panel used by desktop sidebar and mobile sheet; props: { facets, filters, setFilters, clearAllFilters, locked = {}, className = '' }.
import React from 'react';
import { getColorHex } from '@/utils/colors';
import { cn } from '@/utils/cn';
import { recipes } from '@/theme/recipes';
import FilterSection from './filters/FilterSection';
import CheckRow from './filters/CheckRow';
import PillOption from './filters/PillOption';
import SwatchOption from './filters/SwatchOption';
import PriceRange, { PRICE_STEP } from './filters/PriceRange';

const toggleIn = (list = [], value) =>
  list.includes(value) ? list.filter((x) => x !== value) : [...list, value];

const BADGES = [
  ['bestseller', 'Bestsellers'],
  ['new', 'New arrivals'],
  ['sale', 'On sale'],
];

export default function FilterPanel({
  facets,
  filters,
  setFilters,
  clearAllFilters,
  locked = {},
  className = '',
}) {
  const f = facets || {};
  const bounds = f.price && f.price.max - f.price.min >= PRICE_STEP * 2 ? f.price : null;
  const showSlug = (key) => !locked[key] && (f[key === 'pet' ? 'petType' : key] || []).length > 0;

  const badges = BADGES.filter(([k]) => (f.badges?.[k] || 0) > 0 || filters.badge.includes(k));
  const inStockOn = filters.availability.includes('in_stock');

  return (
    <div className={cn('font-body', className)}>
      <div className="flex items-center justify-between pb-3 mb-4 border-b-2 border-dashed border-velvet-plum">
        <h2 className="text-lg font-display font-bold text-velvet-plum">Filters</h2>
        <button
          type="button"
          onClick={clearAllFilters}
          className={cn(
            'text-xs font-extrabold uppercase tracking-wider text-velvet-purple hover:text-velvet-purple-dark underline rounded px-1.5 py-1',
            recipes.focusRing
          )}
        >
          Clear All
        </button>
      </div>

      {showSlug('pet') && (
        <FilterSection title="Pet Companion">
          {f.petType.map((p) => (
            <CheckRow
              key={p.slug}
              label={p.name}
              count={p.count}
              checked={filters.pet.includes(p.slug)}
              onChange={() => setFilters({ pet: toggleIn(filters.pet, p.slug) })}
            />
          ))}
        </FilterSection>
      )}

      {showSlug('category') && (
        <FilterSection title="Category">
          <div className="max-h-56 overflow-y-auto scrollbar-thin pr-1">
            {f.category.map((c) => (
              <CheckRow
                key={c.slug}
                label={c.name}
                count={c.count}
                checked={filters.category.includes(c.slug)}
                onChange={() => setFilters({ category: toggleIn(filters.category, c.slug) })}
              />
            ))}
          </div>
        </FilterSection>
      )}

      {showSlug('subcategory') && (
        <FilterSection title="Type" defaultOpen={filters.subcategory.length > 0}>
          <div className="max-h-56 overflow-y-auto scrollbar-thin pr-1">
            {f.subcategory.map((c) => (
              <CheckRow
                key={c.slug}
                label={c.name}
                count={c.count}
                checked={filters.subcategory.includes(c.slug)}
                onChange={() => setFilters({ subcategory: toggleIn(filters.subcategory, c.slug) })}
              />
            ))}
          </div>
        </FilterSection>
      )}

      {bounds && (
        <FilterSection title="Price Range">
          <PriceRange
            key={`${filters.minPrice}-${filters.maxPrice}-${bounds.min}-${bounds.max}`}
            bounds={bounds}
            min={filters.minPrice}
            max={filters.maxPrice}
            onCommit={setFilters}
          />
        </FilterSection>
      )}

      {(f.lifeStage || []).length > 0 && (
        <FilterSection title="Life Stage">
          <div className="flex flex-wrap gap-2">
            {f.lifeStage.map((o) => (
              <PillOption
                key={o.value}
                label={o.value}
                count={o.count}
                active={filters.lifeStage.includes(o.value)}
                onClick={() => setFilters({ lifeStage: toggleIn(filters.lifeStage, o.value) })}
              />
            ))}
          </div>
        </FilterSection>
      )}

      {(f.size || []).length > 0 && (
        <FilterSection title="Size">
          <div className="flex flex-wrap gap-2">
            {f.size.map((o) => (
              <PillOption
                key={o.value}
                label={o.value}
                active={filters.size.includes(o.value)}
                onClick={() => setFilters({ size: toggleIn(filters.size, o.value) })}
              />
            ))}
          </div>
        </FilterSection>
      )}

      {(f.material || []).length > 0 && (
        <FilterSection title="Material & Craft">
          {f.material.map((o) => (
            <CheckRow
              key={o.value}
              label={o.value}
              count={o.count}
              checked={filters.material.includes(o.value)}
              onChange={() => setFilters({ material: toggleIn(filters.material, o.value) })}
            />
          ))}
        </FilterSection>
      )}

      {(f.color || []).length > 0 && (
        <FilterSection title="Atelier Palette">
          <div className="flex flex-wrap gap-2.5">
            {f.color.map((c) => (
              <SwatchOption
                key={c.value}
                label={c.value}
                count={c.count}
                hex={getColorHex(c.value)}
                active={filters.color.includes(c.value)}
                onClick={() => setFilters({ color: toggleIn(filters.color, c.value) })}
              />
            ))}
          </div>
        </FilterSection>
      )}

      {badges.length > 0 && (
        <FilterSection title="Curated Badges">
          {badges.map(([k, label]) => (
            <CheckRow
              key={k}
              label={label}
              count={f.badges?.[k] ?? 0}
              checked={filters.badge.includes(k)}
              onChange={() => setFilters({ badge: toggleIn(filters.badge, k) })}
            />
          ))}
        </FilterSection>
      )}

      <FilterSection title="Availability">
        <CheckRow
          label="In stock only"
          count={f.availability?.in_stock}
          checked={inStockOn}
          onChange={() => setFilters({ availability: inStockOn ? [] : ['in_stock'] })}
        />
      </FilterSection>
    </div>
  );
}
