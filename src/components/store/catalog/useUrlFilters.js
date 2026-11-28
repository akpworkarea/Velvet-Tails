// src/components/store/catalog/useUrlFilters.js
// Filter state lives in the URL (shareable links, working back button).
import { useSearchParams } from 'react-router-dom';
import { useMemo, useCallback } from 'react';
import { parseFilters, writeFilters } from '@/utils/catalogParams';

export default function useUrlFilters() {
  const [searchParams, setSearchParams] = useSearchParams();
  const filters = useMemo(() => parseFilters(searchParams), [searchParams]);

  /** Apply several changes in ONE navigation; anything but `page` resets to page 1 */
  const setFilters = useCallback(
    (patch) => {
      setSearchParams(
        (prev) => {
          const next = writeFilters(new URLSearchParams(prev), patch);
          if (!('page' in patch)) next.delete('page');
          return next;
        },
        { replace: true }
      );
    },
    [setSearchParams]
  );

  const setFilter = useCallback((key, value) => setFilters({ [key]: value }), [setFilters]);

  const clearAllFilters = useCallback(() => {
    // keep the search term + sort, drop every facet
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams();
        const q = prev.get('q');
        const sort = prev.get('sort');
        if (q) next.set('q', q);
        if (sort) next.set('sort', sort);
        return next;
      },
      { replace: true }
    );
  }, [setSearchParams]);

  return { filters, setFilter, setFilters, clearAllFilters };
}
