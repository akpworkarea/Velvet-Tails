// src/components/store/catalog/FilterPanel.jsx
// One filter UI shared by the desktop sidebar and the mobile bottom sheet.
// Everything is built from the `facets` returned by GET /api/products?facets=all (guide §6.3):
// counts already ignore each facet's own selection, so nothing is ever a dead end.
import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { formatPrice } from '@/utils/formatters';
import { getColorHex } from '@/utils/colors';

const PRICE_STEP = 5000; // ₹50 in paise

function Section({ title, defaultOpen = true, children }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border-b border-velvet-line py-4 first:pt-0 last:border-b-0">
      <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} className="flex items-center justify-between w-full text-left">
        <span className="text-[11px] font-bold uppercase tracking-widest text-velvet-ink">{title}</span>
        <ChevronDown className={`w-4 h-4 text-velvet-muted transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && <div className="pt-3">{children}</div>}
    </div>
  );
}

function CheckRow({ label, count, checked, onChange }) {
  return (
    <label className="flex items-center gap-2.5 cursor-pointer group py-1.5 sm:py-1 min-h-[36px] sm:min-h-0">
      <input type="checkbox" checked={checked} onChange={onChange} className="w-4 h-4 sm:w-3.5 sm:h-3.5 rounded border-velvet-line accent-velvet-purple" />
      <span className="text-xs text-velvet-ink group-hover:text-velvet-purple transition-colors capitalize">{label}</span>
      {count != null && <span className="ml-auto text-[10px] text-velvet-muted">({count})</span>}
    </label>
  );
}

function Pill({ label, active, onClick, count }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors capitalize ${
        active ? 'bg-velvet-purple text-white' : 'bg-velvet-lavender text-velvet-ink hover:bg-velvet-lavender-deep'
      }`}
    >
      {label}
      {count != null && <span className={`ml-1 text-[10px] ${active ? 'text-white/80' : 'text-velvet-muted'}`}>({count})</span>}
    </button>
  );
}

/** Dual-handle slider. Edits are local while dragging and committed on release. */
function PriceRange({ bounds, min, max, onCommit }) {
  const [draft, setDraft] = useState({ lo: min ?? bounds.min, hi: max ?? bounds.max });
  const commit = (next = draft) =>
    onCommit({
      minPrice: next.lo <= bounds.min ? null : next.lo,
      maxPrice: next.hi >= bounds.max ? null : next.hi,
    });
  const span = bounds.max - bounds.min || 1;
  const left = ((draft.lo - bounds.min) / span) * 100;
  const right = ((draft.hi - bounds.min) / span) * 100;
  const handlers = { onPointerUp: () => commit(), onKeyUp: () => commit(), onBlur: () => commit() };

  return (
    <div className="space-y-3">
      <div className="relative h-6">
        <div className="absolute left-0 right-0 top-1/2 -translate-y-1/2 h-1.5 rounded-full bg-velvet-lavender-deep" />
        <div className="absolute top-1/2 -translate-y-1/2 h-1.5 rounded-full bg-velvet-purple" style={{ left: `${left}%`, right: `${100 - right}%` }} />
        <input
          type="range"
          className="price-range"
          aria-label="Minimum price"
          min={bounds.min}
          max={bounds.max}
          step={PRICE_STEP}
          value={draft.lo}
          onChange={(e) => setDraft((d) => ({ ...d, lo: Math.min(+e.target.value, d.hi - PRICE_STEP) }))}
          {...handlers}
        />
        <input
          type="range"
          className="price-range"
          aria-label="Maximum price"
          min={bounds.min}
          max={bounds.max}
          step={PRICE_STEP}
          value={draft.hi}
          onChange={(e) => setDraft((d) => ({ ...d, hi: Math.max(+e.target.value, d.lo + PRICE_STEP) }))}
          {...handlers}
        />
      </div>
      <div className="flex items-center justify-between text-[11px]">
        <span className="font-semibold text-velvet-ink">{formatPrice(draft.lo)}</span>
        <span className="text-velvet-muted">to</span>
        <span className="font-semibold text-velvet-ink">{formatPrice(draft.hi)}</span>
      </div>
    </div>
  );
}

const toggleIn = (list = [], value) => (list.includes(value) ? list.filter((x) => x !== value) : [...list, value]);
const BADGES = [
  ['bestseller', 'Bestsellers'],
  ['new', 'New arrivals'],
  ['sale', 'On sale'],
];

export default function FilterPanel({ facets, filters, setFilters, clearAllFilters, locked = {}, className = '' }) {
  const f = facets || {};
  const bounds = f.price && f.price.max - f.price.min >= PRICE_STEP * 2 ? f.price : null;
  const showSlug = (key) => !locked[key] && (f[key === 'pet' ? 'petType' : key] || []).length > 0;

  const badges = BADGES.filter(([k]) => (f.badges?.[k] || 0) > 0 || filters.badge.includes(k));
  const inStockOn = filters.availability.includes('in_stock');

  return (
    <div className={`font-body ${className}`}>
      <div className="flex items-center justify-between pb-3 mb-4 border-b border-velvet-line">
        <h2 className="text-sm font-display font-semibold text-velvet-ink">Filters</h2>
        <button type="button" onClick={clearAllFilters} className="text-[10px] font-bold uppercase tracking-wider text-velvet-purple hover:text-velvet-purple-dark">
          Clear All
        </button>
      </div>

      {showSlug('pet') && (
        <Section title="Pet Companion">
          {f.petType.map((p) => (
            <CheckRow key={p.slug} label={p.name} count={p.count} checked={filters.pet.includes(p.slug)} onChange={() => setFilters({ pet: toggleIn(filters.pet, p.slug) })} />
          ))}
        </Section>
      )}

      {showSlug('category') && (
        <Section title="Category">
          <div className="max-h-56 overflow-y-auto scrollbar-thin pr-1">
            {f.category.map((c) => (
              <CheckRow key={c.slug} label={c.name} count={c.count} checked={filters.category.includes(c.slug)} onChange={() => setFilters({ category: toggleIn(filters.category, c.slug) })} />
            ))}
          </div>
        </Section>
      )}

      {showSlug('subcategory') && (
        <Section title="Type" defaultOpen={filters.subcategory.length > 0}>
          <div className="max-h-56 overflow-y-auto scrollbar-thin pr-1">
            {f.subcategory.map((c) => (
              <CheckRow key={c.slug} label={c.name} count={c.count} checked={filters.subcategory.includes(c.slug)} onChange={() => setFilters({ subcategory: toggleIn(filters.subcategory, c.slug) })} />
            ))}
          </div>
        </Section>
      )}

      {bounds && (
        <Section title="Price Range">
          <PriceRange
            key={`${filters.minPrice}-${filters.maxPrice}-${bounds.min}-${bounds.max}`}
            bounds={bounds}
            min={filters.minPrice}
            max={filters.maxPrice}
            onCommit={setFilters}
          />
        </Section>
      )}

      {(f.lifeStage || []).length > 0 && (
        <Section title="Life Stage">
          <div className="flex flex-wrap gap-2">
            {f.lifeStage.map((o) => (
              <Pill key={o.value} label={o.value} count={o.count} active={filters.lifeStage.includes(o.value)} onClick={() => setFilters({ lifeStage: toggleIn(filters.lifeStage, o.value) })} />
            ))}
          </div>
        </Section>
      )}

      {(f.size || []).length > 0 && (
        <Section title="Size">
          <div className="flex flex-wrap gap-2">
            {f.size.map((o) => (
              <Pill key={o.value} label={o.value} active={filters.size.includes(o.value)} onClick={() => setFilters({ size: toggleIn(filters.size, o.value) })} />
            ))}
          </div>
        </Section>
      )}

      {(f.material || []).length > 0 && (
        <Section title="Material & Craft">
          {f.material.map((o) => (
            <CheckRow key={o.value} label={o.value} count={o.count} checked={filters.material.includes(o.value)} onChange={() => setFilters({ material: toggleIn(filters.material, o.value) })} />
          ))}
        </Section>
      )}

      {(f.color || []).length > 0 && (
        <Section title="Atelier Palette">
          <div className="flex flex-wrap gap-2.5">
            {f.color.map((c) => {
              const active = filters.color.includes(c.value);
              const hex = getColorHex(c.value);
              return (
                <button
                  key={c.value}
                  type="button"
                  title={`${c.value} (${c.count})`}
                  aria-label={`Colour ${c.value}`}
                  aria-pressed={active}
                  onClick={() => setFilters({ color: toggleIn(filters.color, c.value) })}
                  className={`min-w-8 h-8 rounded-full border-2 transition-all flex items-center justify-center text-[9px] font-bold uppercase ${
                    active ? 'border-velvet-purple ring-2 ring-velvet-purple/30 scale-110' : 'border-velvet-line hover:border-velvet-purple/50'
                  } ${hex ? 'w-8' : 'px-2.5 bg-velvet-lavender text-velvet-ink'}`}
                  style={hex ? { backgroundColor: hex } : undefined}
                >
                  {!hex && c.value}
                </button>
              );
            })}
          </div>
        </Section>
      )}

      {badges.length > 0 && (
        <Section title="Curated Badges">
          {badges.map(([k, label]) => (
            <CheckRow key={k} label={label} count={f.badges?.[k] ?? 0} checked={filters.badge.includes(k)} onChange={() => setFilters({ badge: toggleIn(filters.badge, k) })} />
          ))}
        </Section>
      )}

      <Section title="Availability">
        <CheckRow label="In stock only" count={f.availability?.in_stock} checked={inStockOn} onChange={() => setFilters({ availability: inStockOn ? [] : ['in_stock'] })} />
      </Section>
    </div>
  );
}
