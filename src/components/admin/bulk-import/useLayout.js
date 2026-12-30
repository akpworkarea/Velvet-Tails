// Which of the three bulk-import layouts to draw: mobile (<768px), tablet (768-1279px), desktop.
import { useSyncExternalStore } from 'react';

const QUERIES = ['(max-width: 767px)', '(max-width: 899px)', '(max-width: 1279px)'];

const matches = (q) => typeof window !== 'undefined' && !!window.matchMedia?.(q).matches;
const subscribe = (notify) => {
  const lists = QUERIES.map((q) => window.matchMedia?.(q)).filter(Boolean);
  lists.forEach((l) => l.addEventListener?.('change', notify));
  return () => lists.forEach((l) => l.removeEventListener?.('change', notify));
};
const snapshot = () => (matches(QUERIES[0]) ? 'mobile' : matches(QUERIES[1]) ? 'narrow' : matches(QUERIES[2]) ? 'tablet' : 'desktop');

export default function useLayout() {
  const size = useSyncExternalStore(subscribe, snapshot, () => 'desktop');
  return {
    mobile: size === 'mobile',
    tablet: size === 'narrow' || size === 'tablet',
    desktop: size === 'desktop',
    split: size === 'tablet', // wide enough for list and details side by side
  };
}
