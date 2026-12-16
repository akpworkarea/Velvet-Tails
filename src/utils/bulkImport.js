// src/utils/bulkImport.js – pure rules for the bulk import screens (guide §2, §7)
const MB = 1024 * 1024;

export const CSV_FIELDS = ['animals', 'categories', 'subcategories', 'products', 'variants'];

export const MODES = [
  { value: 'A', title: 'Add new only', note: 'Existing items are never changed.', recommended: true },
  { value: 'B', title: 'Add new and update existing, with review', note: 'You approve every change as before → after.' },
  { value: 'C', title: 'Add new and update existing, no review', note: 'Updates are applied automatically. Use only when you are sure.', risky: true },
];

export const SHEET_LABELS = {
  animals: 'Animals',
  categories: 'Categories',
  subcategories: 'Subcategories',
  products: 'Products',
  variants: 'Variants',
};

const RULES = {
  workbook: { ext: '.xlsx', max: 15 * MB, label: 'The Excel file' },
  csv: { ext: '.csv', max: 10 * MB, label: 'Each CSV file' },
  images: { ext: '.zip', max: 150 * MB, label: 'The photo ZIP' },
};

/** Returns an error message, or '' when the file is acceptable */
export const fileError = (file, kind) => {
  const r = RULES[kind];
  if (!file.name.toLowerCase().endsWith(r.ext)) return `“${file.name}” is not a ${r.ext} file.`;
  if (file.size > r.max) return `${r.label} can be at most ${r.max / MB} MB.`;
  return '';
};

export const buildCheckForm = ({ source, workbook, csv, images, mode, updateStock }) => {
  const fd = new FormData();
  fd.append('mode', mode);
  fd.append('updateStock', String(mode !== 'A' && updateStock));
  // Excel OR CSV, never both
  if (source === 'xlsx') fd.append('workbook', workbook);
  else CSV_FIELDS.forEach((k) => csv[k] && fd.append(k, csv[k]));
  if (images) fd.append('images', images);
  return fd;
};

export const isRunnable = (i) =>
  i.kind !== 'variant' && !['error', 'exists', 'skipped'].includes(i.status) && (i.action === 'create' || i.action === 'update');

export const getWillRun = (items, approved, excluded) =>
  items.filter((i) => isRunnable(i) && !excluded.has(i.id) && (!i.needsApproval || approved.has(i.id)));

/** Top-level rows with their option rows nested; options with no product are returned separately */
export const groupItems = (items = []) => {
  const groups = [];
  const byId = new Map();
  const byCode = new Map();
  items
    .filter((i) => i.kind !== 'variant')
    .forEach((item) => {
      const g = { id: item.id, item, variants: [] };
      groups.push(g);
      byId.set(item.id, g);
      if (item.kind === 'product' && item.data?.code) byCode.set(item.data.code, g);
    });
  const orphans = [];
  items
    .filter((i) => i.kind === 'variant')
    .forEach((v) => {
      const g = v.data?.productItemId === null ? null : byId.get(v.data?.productItemId) || byCode.get(v.data?.code);
      if (g) g.variants.push(v);
      else orphans.push(v);
    });
  return { groups, orphans };
};

/** ids to approve when a product is ticked: the product and any of its options that need it */
export const approvalIds = (group) => [group.item, ...group.variants].filter((i) => i.needsApproval).map((i) => i.id);

export const formatWhen = (iso) =>
  iso ? new Date(iso).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '';

const norm = (v) => String(v ?? '').trim().toLowerCase();
const uniq = (list) => [...new Set(list.filter(Boolean))];

/** Names offered by the autocomplete of a reference column: what exists now plus what this draft creates */
export const refOptions = (kind, cells = {}, catalog, items = []) => {
  const animals = catalog?.animals || [];
  const made = (sheet) => items.filter((i) => i.sheet === sheet && i.action === 'create' && i.cells);
  const animal = norm(cells.animal);
  const category = norm(cells.category);
  const animalsHit = animals.filter((a) => !animal || norm(a.name) === animal);
  if (kind === 'animalRef') return uniq([...animals.map((a) => a.name), ...made('animals').map((i) => i.cells.animal_name)]);
  if (kind === 'categoryRef') {
    return uniq([
      ...animalsHit.flatMap((a) => (a.categories || []).map((c) => c.name)),
      ...made('categories').filter((i) => !animal || norm(i.cells.animal) === animal).map((i) => i.cells.category_name),
    ]);
  }
  if (kind === 'subcategoryRef') {
    return uniq([
      ...animalsHit.flatMap((a) =>
        (a.categories || []).filter((c) => !category || norm(c.name) === category).flatMap((c) => (c.subcategories || []).map((x) => x.name))
      ),
      ...made('subcategories')
        .filter((i) => (!animal || norm(i.cells.animal) === animal) && (!category || norm(i.cells.category) === category))
        .map((i) => i.cells.subcategory_name),
    ]);
  }
  if (kind === 'productRef') return uniq(items.filter((i) => i.kind === 'product').map((i) => i.data?.code));
  return [];
};

/** What "Create it" adds, by the field that was not found (guide 7.8) */
export const CREATE = {
  animal: { sheet: 'animals', nameKey: 'animal_name', parents: [] },
  category: { sheet: 'categories', nameKey: 'category_name', parents: ['animal'] },
  subcategory: { sheet: 'subcategories', nameKey: 'subcategory_name', parents: ['animal', 'category'] },
};

export const describeEdit = (e) => {
  const where = e.sheet ? `${SHEET_LABELS[e.sheet] || e.sheet} · row ${e.row}` : '';
  if (e.type === 'edit') return `${where}: ${e.field} “${e.before ?? ''}” → “${e.after ?? ''}”`;
  if (e.type === 'add') return `${where}: added ${Object.values(e.after || {}).filter(Boolean).join(', ')}`;
  if (e.type === 'delete') return `${where}: removed ${Object.values(e.before || {}).filter(Boolean).join(', ')}`;
  if (e.type === 'settings') return `Settings: mode ${e.before?.mode} → ${e.after?.mode}, stock update ${e.after?.updateStock ? 'on' : 'off'}`;
  return where;
};
