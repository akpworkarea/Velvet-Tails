// Search-and-pick list of products (active AND inactive), found by name or product code. Replaces pasting product IDs.
// props: { ids, onChange(ids), known = [], max = 12, excludeId, label, hint, ordered = true }
//   ids      selected product IDs, in display order (the parent keeps them)
//   known    product summaries the parent already has (skips a lookup)
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowDown, ArrowUp, Plus, Search, X } from 'lucide-react';
import api from '@/services/api';
import StatusPill from './StatusPill';
import { inputCls } from './helpers';

const THUMB = '/logo/215344079_padded_logo.png';

function Thumb({ p }) {
  return (
    <img
      src={p?.image || THUMB}
      alt=""
      className="w-10 h-10 rounded-console border border-velvet-line object-cover bg-velvet-lavender shrink-0"
    />
  );
}

function Code({ children }) {
  return (
    <code className="font-mono text-[11px] font-bold text-velvet-purple bg-velvet-lavender border border-velvet-line rounded px-1.5 py-0.5 whitespace-nowrap">
      {children || 'no code'}
    </code>
  );
}

export default function ProductPicker({ ids, onChange, known = [], max = 12, excludeId, label = 'Products', hint, ordered = true }) {
  const [cache, setCache] = useState(() => new Map(known.map((p) => [String(p._id), p])));
  const [missing, setMissing] = useState(() => new Set());
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(false);
  const [results, setResults] = useState([]);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const boxRef = useRef(null);
  const inputId = useRef(`picker-${Math.random().toString(36).slice(2, 8)}`).current;

  const remember = (list) =>
    setCache((prev) => {
      const next = new Map(prev);
      list.forEach((p) => next.set(String(p._id), p));
      return next;
    });

  // names and codes for ids we have not seen yet (for example a collection opened for editing)
  useEffect(() => {
    const need = ids.filter((id) => !cache.has(String(id)) && !missing.has(String(id)));
    if (!need.length) return undefined;
    let live = true;
    api
      .get('/admin/products', { params: { ids: need.join(',') } })
      .then(({ data }) => {
        if (!live) return;
        remember(data.items || []);
        const found = new Set((data.items || []).map((p) => String(p._id)));
        setMissing((m) => new Set([...m, ...need.filter((id) => !found.has(String(id))).map(String)]));
      })
      .catch(() => live && setMissing((m) => new Set([...m, ...need.map(String)])));
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ids.join(',')]);

  // search as the admin types (small delay so we do not call the server on every key)
  useEffect(() => {
    if (!open) return undefined;
    const ctrl = new AbortController();
    const t = setTimeout(() => {
      setBusy(true);
      setFailed(false);
      api
        .get('/admin/products', { params: { q: q.trim() || undefined, limit: 8 }, signal: ctrl.signal })
        .then(({ data }) => {
          remember(data.items || []);
          setResults(data.items || []);
        })
        .catch((e) => {
          if (e?.code !== 'ERR_CANCELED') setFailed(true);
        })
        .finally(() => !ctrl.signal.aborted && setBusy(false));
    }, q ? 250 : 0);
    return () => {
      clearTimeout(t);
      ctrl.abort();
    };
  }, [q, open]);

  useEffect(() => {
    const away = (e) => {
      if (boxRef.current && !boxRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', away);
    return () => document.removeEventListener('mousedown', away);
  }, []);

  const chosen = useMemo(() => new Set(ids.map(String)), [ids]);
  const full = ids.length >= max;
  const add = (p) => {
    if (full || chosen.has(String(p._id))) return;
    onChange([...ids, String(p._id)]);
  };
  const move = (i, d) => {
    const a = [...ids];
    [a[i], a[i + d]] = [a[i + d], a[i]];
    onChange(a);
  };
  const shown = results.filter((p) => String(p._id) !== String(excludeId));

  return (
    <div className="space-y-2.5">
      <label htmlFor={inputId} className="block text-[12.5px] font-extrabold text-velvet-plum">
        {label}{' '}
        <span className="font-semibold text-velvet-muted">
          ({ids.length}/{max})
        </span>
      </label>

      <div ref={boxRef} className="relative">
        <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-velvet-muted pointer-events-none" aria-hidden="true" />
        <input
          id={inputId}
          className={`${inputCls} !pl-10`}
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={(e) => {
            if (e.key === 'Escape') setOpen(false);
            if (e.key === 'Enter') e.preventDefault(); // never submit the product form from here
          }}
          placeholder={full ? `Maximum of ${max} reached` : 'Search by product name or code…'}
          disabled={full}
          autoComplete="off"
          role="combobox"
          aria-expanded={open}
          aria-controls={`${inputId}-list`}
        />

        {open && !full && (
          <div
            id={`${inputId}-list`}
            role="listbox"
            aria-label="Matching products"
            className="absolute z-20 left-0 right-0 mt-1 max-h-72 overflow-y-auto rounded-console border border-velvet-line bg-white shadow-lg"
          >
            {busy && !shown.length && <p className="px-3.5 py-3 text-xs text-velvet-muted">Searching…</p>}
            {failed && <p className="px-3.5 py-3 text-xs font-bold text-velvet-plum">Could not search. Try again.</p>}
            {!busy && !failed && !shown.length && (
              <p className="px-3.5 py-3 text-xs text-velvet-muted">{q ? `No product matches “${q}”.` : 'No products yet.'}</p>
            )}
            {shown.map((p) => {
              const added = chosen.has(String(p._id));
              return (
                <button
                  key={p._id}
                  type="button"
                  role="option"
                  aria-selected={added}
                  disabled={added}
                  onClick={() => add(p)}
                  className="w-full flex items-center gap-3 px-3 py-2 text-left border-b last:border-b-0 border-velvet-line hover:bg-velvet-lavender/60 focus-visible:outline-none focus-visible:bg-velvet-lavender disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  <Thumb p={p} />
                  <span className="flex-1 min-w-0">
                    <span className="block text-sm font-bold text-velvet-ink truncate">{p.title}</span>
                    <span className="flex flex-wrap items-center gap-1.5 mt-0.5">
                      <Code>{p.productCode}</Code>
                      {!p.isActive && <StatusPill tone="bad">Inactive</StatusPill>}
                    </span>
                  </span>
                  {added ? (
                    <span className="text-xs font-bold text-velvet-muted">Added</span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-xs font-extrabold text-velvet-purple">
                      <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                      Add
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {hint && <p className="text-xs text-velvet-muted">{hint}</p>}

      {ids.length > 0 && (
        <ul className="space-y-1.5" aria-label="Selected products">
          {ids.map((id, i) => {
            const p = cache.get(String(id));
            const gone = !p && missing.has(String(id));
            return (
              <li key={`${id}-${i}`} className="flex items-center gap-2.5 px-2.5 py-2 rounded-console border border-velvet-line bg-velvet-lavender/30">
                {ordered && <span className="w-5 text-xs font-bold text-velvet-muted tabular-nums text-center">{i + 1}</span>}
                <Thumb p={p} />
                <span className="flex-1 min-w-0">
                  <span className="block text-sm font-bold text-velvet-ink truncate">
                    {p ? p.title : gone ? 'This product no longer exists' : 'Loading…'}
                  </span>
                  {p && (
                    <span className="flex flex-wrap items-center gap-1.5 mt-0.5">
                      <Code>{p.productCode}</Code>
                      {!p.isActive && <StatusPill tone="bad">Inactive</StatusPill>}
                    </span>
                  )}
                </span>
                {ordered && (
                  <>
                    <button
                      type="button"
                      aria-label={`Move ${p?.title || 'product'} up`}
                      disabled={i === 0}
                      onClick={() => move(i, -1)}
                      className="p-2 rounded-console text-velvet-muted hover:text-velvet-purple disabled:opacity-30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-velvet-purple/20"
                    >
                      <ArrowUp className="w-4 h-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      aria-label={`Move ${p?.title || 'product'} down`}
                      disabled={i === ids.length - 1}
                      onClick={() => move(i, 1)}
                      className="p-2 rounded-console text-velvet-muted hover:text-velvet-purple disabled:opacity-30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-velvet-purple/20"
                    >
                      <ArrowDown className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </>
                )}
                <button
                  type="button"
                  aria-label={`Remove ${p?.title || 'product'}`}
                  onClick={() => onChange(ids.filter((_, j) => j !== i))}
                  className="p-2 rounded-console text-velvet-plum hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-velvet-purple/20"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
