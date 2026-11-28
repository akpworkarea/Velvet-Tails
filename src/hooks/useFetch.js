// src/hooks/useFetch.js
// Tiny data hook: runs `loader(signal)` whenever `key` changes, ignores stale responses,
// keeps the previous data on screen while the next request is in flight (no flicker).
import { useCallback, useEffect, useRef, useState } from 'react';
import { errMsg } from '@/services/api.js';

export default function useFetch(loader, key, { enabled = true, keepPrevious = true } = {}) {
  const [state, setState] = useState({ data: null, loading: enabled, error: '' });
  const loaderRef = useRef(loader);
  loaderRef.current = loader;
  const [nonce, setNonce] = useState(0);

  useEffect(() => {
    if (!enabled) return undefined;
    const ctrl = new AbortController();
    setState((s) => ({ data: keepPrevious ? s.data : null, loading: true, error: '' }));
    Promise.resolve(loaderRef.current(ctrl.signal))
      .then((data) => {
        if (!ctrl.signal.aborted) setState({ data, loading: false, error: '' });
      })
      .catch((e) => {
        if (ctrl.signal.aborted || e?.code === 'ERR_CANCELED') return;
        setState((s) => ({ data: keepPrevious ? s.data : null, loading: false, error: errMsg(e) }));
      });
    return () => ctrl.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, enabled, nonce]);

  const reload = useCallback(() => setNonce((n) => n + 1), []);
  return { ...state, reload, setData: (data) => setState((s) => ({ ...s, data })) };
}
