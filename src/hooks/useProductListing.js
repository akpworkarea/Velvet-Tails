// src/hooks/useProductListing.js
// One server-driven listing engine for Shop, Animal, Category, Collection and Search pages.
import { useMemo } from 'react';
import useUrlFilters from '@/components/store/catalog/useUrlFilters';
import useFetch from './useFetch';
import { getProducts, getCollection } from '@/services/catalogApi';
import { toApiParams } from '@/utils/catalogParams';

export const PAGE_SIZE = 12;

/**
 * @param {object}  opts
 * @param {object}  opts.locked      params fixed by the page, e.g. { pet: 'cats', category: 'cat-accessories' }
 * @param {string}  opts.collection  when set, query /collections/:slug instead of /products
 */
export default function useProductListing({ locked = {}, collection = null, limit = PAGE_SIZE, enabled = true } = {}) {
  const url = useUrlFilters();
  const { filters } = url;

  const lockedKey = JSON.stringify(locked);
  const params = useMemo(
    () => toApiParams(filters, { locked: JSON.parse(lockedKey), limit }),
    [filters, lockedKey, limit]
  );

  const res = useFetch(
    (signal) => (collection ? getCollection(collection, params, signal) : getProducts(params, signal)),
    `${collection || 'products'}:${JSON.stringify(params)}`,
    { enabled }
  );

  const d = res.data || {};
  return {
    ...url,
    items: d.items || [],
    total: d.total ?? 0,
    page: d.page ?? filters.page,
    totalPages: d.totalPages ?? 1,
    hasMore: !!d.hasMore,
    facets: d.facets || null,
    didYouMean: d.didYouMean || '',
    collection: d.collection || null,
    loading: res.loading,
    error: res.error,
    reload: res.reload,
    limit,
  };
}
