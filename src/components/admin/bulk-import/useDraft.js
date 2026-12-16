// Local copy of the checked draft plus every on-screen fix (guide 5.8 to 5.13, 7.8).
// Changes are sent one at a time, each with the latest version, and merged from the changed rows only.
import { useEffect, useRef, useState } from 'react';
import { addRow, deleteRow, editRows, updateSettings } from '@/services/importApi';
import { toast } from '@/utils/toast';
import { errMsg } from '@/services/api';

const fromJob = (job) => ({
  items: job.items || [],
  summary: job.summary || {},
  canImport: !!job.canImport,
  version: job.version ?? 0,
  mode: job.mode,
  updateStock: !!job.updateStock,
  editCount: job.editCount || 0,
});

export default function useDraft(job, { reload, expire }) {
  const [draft, setDraft] = useState(() => fromJob(job));
  const [seen, setSeen] = useState(job);
  const [undo, setUndo] = useState([]);
  const [pending, setPending] = useState([]);
  const [flash, setFlash] = useState(() => new Set());
  const [errors, setErrors] = useState({});
  const ver = useRef(job.version ?? 0);
  const chain = useRef(Promise.resolve());
  const timer = useRef(null);

  // the page loaded the job again (e.g. after a version conflict): start from that copy
  if (seen !== job) {
    setSeen(job);
    setDraft(fromJob(job));
    setUndo([]);
  }
  useEffect(() => {
    ver.current = job.version ?? 0;
  }, [job]);
  useEffect(() => () => clearTimeout(timer.current), []);

  const apply = (res, extra = {}) => {
    setDraft((d) => {
      const rows = new Map(d.items.map((i) => [i.id, i]));
      (res.items || []).forEach((i) => rows.set(i.id, i));
      (res.removedIds || []).forEach((id) => rows.delete(id));
      return {
        ...d,
        items: [...rows.values()],
        summary: res.summary ?? d.summary,
        canImport: res.canImport ?? d.canImport,
        version: res.version ?? d.version,
        ...(res.mode ? { mode: res.mode, updateStock: !!res.updateStock } : {}),
        editCount: d.editCount + (extra.changes || 0),
      };
    });
    setFlash(new Set((res.items || []).map((i) => i.id)));
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setFlash(new Set()), 2000);
  };

  const fail = (e, errKey) => {
    const code = e.response?.status;
    const text = errMsg(e);
    if (code === 400 && errKey) setErrors((x) => ({ ...x, [errKey]: text }));
    else if (code === 409 && e.response?.data?.version !== undefined) {
      toast.error('Someone else changed this draft. Loading the latest version.');
      reload();
    } else if (code === 409 || code === 404) {
      toast.error(text);
      reload();
    } else if (code === 410) expire(text);
    else if (code === 400) toast.error(text);
    else toast.error('Could not apply the change. Try again.');
  };

  // one request at a time, in order, each with the newest version
  const send = (key, call, { errKey, done } = {}) => {
    setPending((p) => [...p, key]);
    if (errKey) setErrors((x) => ({ ...x, [errKey]: '' }));
    const run = chain.current.then(async () => {
      const res = await call(ver.current);
      ver.current = res.version ?? ver.current;
      return res;
    });
    chain.current = run.catch(() => {});
    return run
      .then((res) => {
        done?.(res);
        return res;
      })
      .catch((e) => {
        fail(e, errKey);
        return null;
      })
      .finally(() =>
        setPending((p) => {
          const at = p.indexOf(key);
          return at < 0 ? p : [...p.slice(0, at), ...p.slice(at + 1)];
        })
      );
  };

  const others = (res, own) => {
    const n = (res.items || []).filter((i) => !own.includes(i.id)).length;
    if (n > 0) toast.info(`${n} other row${n === 1 ? '' : 's'} changed too.`);
  };
  const push = (entry, record) => record && setUndo((u) => [...u, entry]);

  const edit = (item, field, value, { record = true } = {}) => {
    const key = `${item.id}|${field}`;
    return send(key, (v) => editRows(job.id, [{ sheet: item.sheet, row: item.row, field, value }], v), {
      errKey: key,
      done: (res) => {
        const edited = res.edited || [];
        apply(res, { changes: edited.length });
        edited.forEach((e) => push({ type: 'edit', sheet: e.sheet, row: e.row, field: e.field, before: e.before ?? '' }, record));
        others(res, [item.id]);
      },
    });
  };

  const add = (sheet, cells, { record = true, errKey } = {}) =>
    send(`add|${sheet}`, (v) => addRow(job.id, sheet, cells, v), {
      errKey,
      done: (res) => {
        apply(res, { changes: 1 });
        if (res.added) push({ type: 'add', sheet: res.added.sheet, row: res.added.row }, record);
        others(res, res.added ? [res.added.id] : []);
      },
    });

  const remove = (item, { record = true } = {}) =>
    send(`${item.id}|remove`, (v) => deleteRow(job.id, item.sheet, item.row, v), {
      done: (res) => {
        apply(res, { changes: 1 });
        if (res.deleted) push({ type: 'delete', sheet: item.sheet, cells: res.deleted.cells }, record);
        others(res, []);
      },
    });

  const settings = (patch, { record = true } = {}) => {
    const before = { mode: draft.mode, updateStock: draft.updateStock };
    return send('settings', (v) => updateSettings(job.id, patch, v), {
      done: (res) => {
        apply(res, { changes: 1 });
        push({ type: 'settings', before }, record);
      },
    });
  };

  const undoLast = () => {
    const last = undo[undo.length - 1];
    if (!last) return;
    setUndo((u) => u.slice(0, -1));
    const opts = { record: false };
    if (last.type === 'edit') edit({ id: `${last.sheet}:${last.row}`, sheet: last.sheet, row: last.row }, last.field, last.before, opts);
    else if (last.type === 'add') remove({ id: `${last.sheet}:${last.row}`, sheet: last.sheet, row: last.row }, opts);
    else if (last.type === 'delete') add(last.sheet, last.cells, opts);
    else if (last.type === 'settings') settings(last.before, opts);
  };

  return {
    draft,
    flash,
    errors,
    pending,
    busy: pending.length > 0,
    isPending: (key) => pending.includes(key),
    rowPending: (id) => pending.some((k) => k.startsWith(`${id}|`)),
    canUndo: undo.length > 0,
    edit,
    add,
    remove,
    settings,
    undoLast,
  };
}
