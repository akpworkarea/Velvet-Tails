export const inputCls = 'w-full px-3.5 py-2.5 text-sm bg-white text-velvet-ink border border-velvet-line rounded-lg focus:outline-none focus:border-velvet-purple focus:ring-2 focus:ring-velvet-purple/20 disabled:bg-velvet-lavender/40 disabled:text-velvet-muted';

/** Admin FormData helper: JSON-stringify objects/arrays, drop undefined/null, booleans as "true"/"false" */
export const toFormData = (obj) => {
  const fd = new FormData();
  Object.entries(obj).forEach(([k, v]) => {
    if (v === undefined || v === null) return;
    if (v instanceof File) fd.append(k, v);
    else if (typeof v === 'object') fd.append(k, JSON.stringify(v));
    else fd.append(k, String(v));
  });
  return fd;
};
