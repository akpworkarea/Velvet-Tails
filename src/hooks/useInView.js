// Tracks viewport intersection via IntersectionObserver (one-shot by default, or continuous when once=false).
import { useEffect, useRef, useState } from 'react';

export default function useInView({
  threshold = 0.12,
  rootMargin = '0px 0px -32px 0px',
  once = true,
} = {}) {
  const ref = useRef(null);
  const [inView, setInView] = useState(() => {
    if (typeof window === 'undefined') return true;
    if (once && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return true;
    if (typeof IntersectionObserver === 'undefined') return true;
    return !once;
  });

  useEffect(() => {
    if (once && inView) return undefined;
    const node = ref.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const hit = entries.some((entry) => entry.isIntersecting);
        if (once) {
          if (hit) {
            setInView(true);
            observer.disconnect();
          }
        } else {
          setInView(hit);
        }
      },
      { threshold, rootMargin }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [inView, once, threshold, rootMargin]);

  return [ref, inView];
}
