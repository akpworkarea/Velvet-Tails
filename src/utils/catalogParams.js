// src/utils/catalogParams.js
// URL query  <->  filters  <->  GET /api/products params  (guide §6.3).
// URL names == API names, so links like /shop?badge=sale&pet=cats just work.
export const MULTI_KEYS = ['pet', 'category', 'subcategory', 'lifeStage', 'material', 'size', 'color', 'badge', 'availability'];

export const SORTS = [
  { value: 'featured', label: 'Featured' },
  { value: 'newest', label: 'Newest' },
  { value: 'bestselling', label: 'Best selling' },
  { value: 'rating', label: 'Top rated' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
];
const SORT_VALUES = [...SORTS.map((s) => s.value), 'relevance', 'manual'];

// old links used singular pet names
const PET_ALIAS = { cat: 'cats', dog: 'dogs' };

const list = (params, name) =>
  (params.get(name) || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

const num = (params, name) => {
  const raw = params.get(name);
  if (raw === null || raw === '') return null;
  const n = Number(raw);
  return Number.isFinite(n) ? n : null;
};

export const parseFilters = (params) => {
  const f = {
    group: params.get('group') || '',
    q: (params.get('q') || '').slice(0, 100),
    minPrice: num(params, 'minPrice'),
    maxPrice: num(params, 'maxPrice'),
    sort: SORT_VALUES.includes(params.get('sort')) ? params.get('sort') : '',
    page: Math.max(1, Number(params.get('page')) || 1),
  };
  MULTI_KEYS.forEach((k) => {
    f[k] = list(params, k);
  });
  f.pet = f.pet.map((p) => PET_ALIAS[p] || p);
  return f;
};

export const writeFilters = (params, patch) => {
  Object.entries(patch).forEach(([key, value]) => {
    const empty = value === null || value === undefined || value === '' || value === false || (Array.isArray(value) && !value.length);
    if (empty) params.delete(key);
    else params.set(key, Array.isArray(value) ? value.join(',') : String(value));
  });
  return params;
};

/** filters (+ page-locked values) → axios params */
export const toApiParams = (filters, { locked = {}, limit = 12, facets = 'all' } = {}) => {
  const out = { limit, page: filters.page };
  if (facets) out.facets = facets;
  const put = (k, v) => {
    const val = Array.isArray(v) ? v.join(',') : v;
    if (val !== '' && val !== null && val !== undefined) out[k] = val;
  };
  MULTI_KEYS.forEach((k) => put(k, locked[k] ?? filters[k]));
  ['group', 'q', 'minPrice', 'maxPrice'].forEach((k) => put(k, locked[k] ?? filters[k]));
  if (filters.sort) out.sort = filters.sort;
  return out;
};

export const hasActiveFilters = (filters, locked = {}) =>
  MULTI_KEYS.some((k) => !locked[k] && filters[k].length) ||
  filters.minPrice !== null ||
  filters.maxPrice !== null ||
  (!locked.q && !!filters.q);
