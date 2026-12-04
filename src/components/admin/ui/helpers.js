export const inputCls = 'w-full min-h-console-touch md:min-h-console-control px-3.5 py-2 text-base md:text-sm bg-white text-velvet-ink placeholder:text-velvet-muted border border-velvet-line rounded-console transition-colors duration-fast focus:outline-none focus:border-velvet-purple focus:ring-2 focus:ring-velvet-purple/20 aria-[invalid=true]:border-2 aria-[invalid=true]:border-velvet-plum aria-[invalid=true]:bg-velvet-lavender disabled:bg-velvet-lavender/40 disabled:text-velvet-muted disabled:cursor-not-allowed';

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
