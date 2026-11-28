// src/hooks/usePageTitle.js
import { useEffect } from 'react';

const SUFFIX = 'The Velvet Tails';

export default function usePageTitle(title) {
  useEffect(() => {
    if (!title) return undefined;
    const previous = document.title;
    document.title = `${title} | ${SUFFIX}`;
    return () => {
      document.title = previous;
    };
  }, [title]);
}
