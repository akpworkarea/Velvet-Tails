import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react';

const state = { job: null, posts: [], calls: [], gets: 0, commitError: null, rowsError: null, version: 0 };

vi.mock('@/services/api.js', async (orig) => {
  const real = await orig();
  const ok = (data, status = 200) => Promise.resolve({ data, status, headers: {} });
  const delta = (extra = {}) => {
    state.version += 1;
    return { version: state.version, canImport: true, summary: state.job.summary, items: [], removedIds: [], ...extra };
  };
  const get = (url) => {
    if (url === '/auth/me') return ok({ user: { name: 'A', email: 'a@b.com', role: 'admin' } });
    if (url === '/admin/import/jobs') return ok({ jobs: [] });
    if (url === '/admin/import/jobs/j1') {
      state.gets += 1;
      return ok({ job: state.job });
    }
    if (url === '/admin/import/jobs/j1/edits') return ok({ version: state.version, edits: [] });
    if (url === '/admin/import/schema') {
      return ok({ maxRows: 500, sheets: { products: { columns: [{ key: 'title', kind: 'text', required: 'yes', max: 200 }, { key: 'category', kind: 'categoryRef', required: 'new' }] }, animals: { columns: [{ key: 'animal_name', kind: 'text', required: 'yes' }] } } });
    }
    if (url === '/admin/import/catalog') return ok({ animals: [{ id: 'a1', name: 'Dog', categories: [{ id: 'c1', name: 'Harnesses', subcategories: [] }] }] });
    return ok({ items: [], ids: [], count: 0 });
  };
  const send = (method) => (url, body) => {
    state.posts.push([url, body]);
    state.calls.push([method, url, body]);
    if (url === '/admin/import/check') return ok({ job: state.job }, 201);
    if (url.endsWith('/commit')) {
      if (state.commitError) return Promise.reject({ response: state.commitError });
      state.job = { ...state.job, status: 'importing', progress: { total: 2, done: 0 } };
      return ok({ job: state.job }, 202);
    }
    if (url.endsWith('/rows') && method === 'patch') {
      if (state.rowsError) return Promise.reject({ response: state.rowsError });
      const e = body.edits[0];
      const fixed = { ...state.job.items[3], status: 'ready', issues: [], cells: { ...state.job.items[3].cells, [e.field]: e.value } };
      return ok(delta({ summary: { total: { rows: 4, ready: 3, error: 0, toCreate: 2, toUpdate: 1 }, bySheet: {} }, items: [fixed], edited: [{ id: 'products:4', sheet: e.sheet, row: e.row, field: e.field, before: 'Harnes', after: e.value }] }));
    }
    if (url.endsWith('/rows')) return ok(delta({ added: { id: 'animals:9', sheet: body.sheet, row: 9 } }), 201);
    if (url.endsWith('/settings')) return ok(delta({ mode: body.mode ?? state.job.mode, updateStock: !!body.updateStock }));
    return ok({});
  };
  return { ...real, default: { get, post: send('post'), patch: send('patch'), delete: send('delete') }, refreshAccessToken: () => Promise.resolve('t') };
});

const item = (id, over) => ({ id, sheet: id.split(':')[0], row: Number(id.split(':')[1]), kind: 'product', label: id, action: 'create', status: 'ready', needsApproval: false, issues: [], changes: [], ...over });

const checked = () => ({
  id: 'j1', canEdit: true, version: 0, editCount: 0, format: 'xlsx', mode: 'B', updateStock: false, status: 'checked', fileNames: ['p.xlsx'], canImport: true, hasZip: false, imagesAvailable: true, fileIssues: [],
  summary: { total: { rows: 4, ready: 2, error: 1, toCreate: 1, toUpdate: 1 }, bySheet: {} },
  items: [
    item('products:2', { label: 'New collar', data: { code: 'N1' } }),
    item('variants:2', { kind: 'variant', label: 'Red option', data: { code: 'N1', productItemId: 'products:2' } }),
    item('products:3', { label: 'Old collar', action: 'update', needsApproval: true, data: { code: 'O1' }, changes: [{ field: 'inventory', label: 'Stock', before: 1, after: 9, stock: true }] }),
    item('products:4', { label: 'Bad harness', status: 'error', data: { code: 'B1' }, cells: { animal: 'Dog', category: 'Harnes', title: 'Bad harness' }, issues: [{ level: 'error', field: 'category', code: 'NOT_FOUND', message: 'Category not found', suggestions: ['Harnesses'] }] }),
  ],
});

const mountAt = async (path) => {
  vi.resetModules();
  localStorage.setItem('vt_has_session', '1');
  window.history.pushState({}, '', path);
  const { default: App } = await import('@/App.jsx');
  const { Provider } = await import('react-redux');
  const { store } = await import('@/store/index.js');
  return render(<Provider store={store}><App /></Provider>);
};
const find = (t) => screen.findByText(t, {}, { timeout: 5000 });

beforeEach(() => {
  cleanup();
  localStorage.clear();
  state.job = checked();
  state.posts = [];
  state.commitError = null;
  state.rowsError = null;
  state.calls = [];
  state.gets = 0;
  state.version = 0;
  window.scrollTo = () => {};
});

describe('bulk import', () => {
  it('uploads a workbook with the right fields and opens the review', async () => {
    await mountAt('/admin/products/bulk-import');
    const input = await screen.findByLabelText(/Drop your Excel file/, {}, { timeout: 5000 });
    fireEvent.change(input, { target: { files: [new File(['x'], 'p.xlsx')] } });
    fireEvent.click(screen.getByRole('button', { name: 'Check file' }));
    await find('Review your file');
    const fd = state.posts.find(([u]) => u === '/admin/import/check')[1];
    expect([...fd.keys()]).toEqual(['mode', 'updateStock', 'workbook']);
  });

  it('counts approvals, commits the chosen ids, then polls to the done screen', async () => {
    await mountAt('/admin/products/bulk-import/j1');
    await find('Import 2 items');
    fireEvent.click(screen.getByLabelText('Approve Old collar'));
    fireEvent.click(screen.getByRole('button', { name: 'Import 3 items' }));
    fireEvent.click(screen.getByRole('button', { name: 'Import' }));
    await find('Importing…');
    expect(state.posts.at(-1)[1]).toEqual({ approve: ['products:3'], exclude: [] });
    state.job = { ...state.job, status: 'done', progress: { total: 2, done: 2, created: 1, updated: 1 }, results: [{ id: 'products:2', sheet: 'products', row: 2, label: 'New collar', outcome: 'created' }] };
    await waitFor(() => expect(screen.getByText('Import finished')).toBeTruthy(), { timeout: 5000 });
  });

  it('shows options under the product, and suggestions on an error row', async () => {
    await mountAt('/admin/products/bulk-import/j1');
    fireEvent.click(await find('New collar'));
    expect(screen.getByText('Red option')).toBeTruthy();
    fireEvent.click(screen.getByText('Bad harness'));
    expect(screen.getByRole('button', { name: 'Harnesses' })).toBeTruthy();
    expect(screen.queryByLabelText('Approve Bad harness')).toBeNull();
  });

  it('expired photos (410) disable the import', async () => {
    state.commitError = { status: 410, data: { error: 'The uploaded images are no longer available.' } };
    await mountAt('/admin/products/bulk-import/j1');
    fireEvent.click(await find('Import 2 items'));
    fireEvent.click(screen.getByRole('button', { name: 'Import' }));
    await find('The uploaded images are no longer available.');
    expect(screen.getByText('Upload again')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Import 2 items' }).disabled).toBe(true);
  });

  it('clicking a suggestion sends the fix and clears the row without a reload', async () => {
    await mountAt('/admin/products/bulk-import/j1');
    fireEvent.click(await find('Bad harness'));
    fireEvent.click(screen.getByRole('button', { name: 'Harnesses' }));
    await find('Import 3 items');
    const patch = state.calls.find(([m, u]) => m === 'patch' && u.endsWith('/rows'));
    expect(patch[2]).toEqual({ edits: [{ sheet: 'products', row: 4, field: 'category', value: 'Harnesses' }], baseVersion: 0 });
    expect(screen.queryByText('This row will not be imported.')).toBeNull();
    expect(state.gets).toBe(1);
    expect(screen.getByText('1 fix made')).toBeTruthy();
  });

  it('"Create it" adds an animal row on the animals tab', async () => {
    state.job.items[3].issues = [{ level: 'error', field: 'animal', code: 'NOT_FOUND', message: 'Animal not found' }];
    state.job.items[3].cells.animal = 'Kangaroo';
    await mountAt('/admin/products/bulk-import/j1');
    fireEvent.click(await find('Bad harness'));
    fireEvent.click(screen.getByRole('button', { name: /Create .Kangaroo. as a new animal/ }));
    fireEvent.click(screen.getByRole('button', { name: 'Create animal' }));
    await waitFor(() => expect(state.calls.some(([m, u]) => m === 'post' && u.endsWith('/rows'))).toBe(true));
    expect(state.calls.find(([, u]) => u.endsWith('/rows'))[2]).toEqual({ sheet: 'animals', cells: { animal_name: 'Kangaroo' }, baseVersion: 0 });
  });

  it('chains the version: each change is sent with the version the last one returned', async () => {
    await mountAt('/admin/products/bulk-import/j1');
    const mode = await screen.findByLabelText('Mode', {}, { timeout: 5000 });
    fireEvent.change(mode, { target: { value: 'A' } });
    await waitFor(() => expect(mode.value).toBe('A'));
    fireEvent.change(mode, { target: { value: 'B' } });
    await waitFor(() => expect(state.calls.filter(([, u]) => u.endsWith('/settings')).length).toBe(2));
    const bodies = state.calls.filter(([, u]) => u.endsWith('/settings')).map(([, , b]) => b);
    expect(bodies).toEqual([{ mode: 'A', baseVersion: 0 }, { mode: 'B', baseVersion: 1 }]);
  });

  it('a version conflict reloads the draft', async () => {
    state.rowsError = { status: 409, data: { error: 'The draft was changed.', version: 5 } };
    await mountAt('/admin/products/bulk-import/j1');
    fireEvent.click(await find('Bad harness'));
    fireEvent.click(screen.getByRole('button', { name: 'Harnesses' }));
    await waitFor(() => expect(state.gets).toBe(2), { timeout: 5000 });
  });
});

describe('bulk import counts', () => {
  it('the (i) beside Import shows every type and the total, options included', async () => {
    await mountAt('/admin/products/bulk-import/j1');
    fireEvent.click(await screen.findByRole('button', { name: 'Items to import by type' }, { timeout: 5000 }));
    const text = screen.getByRole('tooltip').textContent;
    expect(text).toBe('Animals0Categories0Subcategories0Products1Variants1Total2');
  });

  it('leaving out the only option of a new product removes both from the count', async () => {
    await mountAt('/admin/products/bulk-import/j1');
    fireEvent.click(await find('New collar'));
    fireEvent.click(screen.getAllByRole('button', { name: 'Leave out' })[0]);
    fireEvent.click(screen.getByRole('button', { name: 'Leave out 2 rows' }));
    expect(screen.getByRole('button', { name: /^Import \d+ items?$/ }).textContent).toBe('Import 0 items');
  });
});

import { getBlocked, getHeld, getWillRun, sortIssues } from '@/utils/bulkImport';

describe('bulk import rules', () => {
  const row = (id, kind, data, over = {}) => ({ id, kind, label: id, action: 'create', status: 'ready', issues: [], data, ...over });
  const items = [
    row('animals:5', 'animal', { key: 'birds' }),
    row('categories:5', 'category', { animalKey: 'birds', key: 'toys' }),
    row('products:5', 'product', { code: 'P1', tax: { animalKey: 'birds', categoryKey: 'toys', subcategoryKey: null } }),
    row('variants:5', 'variant', { code: 'P1', productItemId: 'products:5' }),
  ];

  it('leaving out a new parent also removes everything under it', () => {
    expect(getWillRun(items, new Set(), new Set(), 'A')).toHaveLength(4);
    expect(getWillRun(items, new Set(), new Set(['animals:5']), 'A')).toHaveLength(0);
    expect(getBlocked(items, new Set(), new Set(['animals:5']), 'A').get('products:5').id).toBe('animals:5');
    expect(getWillRun(items, new Set(), new Set(['categories:5']), 'A')).toHaveLength(1);
  });

  it('everything under a left-out row is held, variants included', () => {
    const held = getHeld(items, new Set(), new Set(['categories:5']), 'A');
    expect([...held.keys()]).toEqual(['products:5', 'variants:5']);
    expect(held.get('variants:5').root.id).toBe('categories:5');
    expect([...getHeld(items, new Set(), new Set(['products:5']), 'A').keys()]).toEqual(['variants:5']);
  });

  it('shows the error before a warning', () => {
    expect(sortIssues([{ level: 'warning' }, { level: 'error' }])[0].level).toBe('error');
  });
});

describe('bulk import upload page', () => {
  it('a chosen file can be removed, and the others stay', async () => {
    await mountAt('/admin/products/bulk-import');
    const excel = await screen.findByLabelText(/Drop your Excel file/, {}, { timeout: 5000 });
    fireEvent.change(excel, { target: { files: [new File(['x'], 'mine.xlsx')] } });
    fireEvent.change(screen.getByLabelText(/Photos \(optional\)/), { target: { files: [new File(['x'], 'pics.zip')] } });
    fireEvent.click(screen.getByRole('button', { name: 'Remove mine.xlsx' }));
    expect(screen.queryByText('mine.xlsx')).toBeNull();
    expect(screen.queryByText('pics.zip')).not.toBeNull();
    expect(screen.getByRole('button', { name: 'Check file' }).disabled).toBe(true);
  });

  it('an opened import has a way back', async () => {
    await mountAt('/admin/products/bulk-import/j1');
    const back = await screen.findByRole('link', { name: 'Back to bulk import' }, { timeout: 5000 });
    expect(back.getAttribute('href')).toBe('/admin/products/bulk-import');
  });
});

describe('bulk import leave out', () => {
  it('asks first when other rows go with it', async () => {
    await mountAt('/admin/products/bulk-import/j1');
    fireEvent.click(await find('New collar'));
    const button = () => screen.getByRole('button', { name: /^Import \d+ items?$/ });
    const before = button().textContent;
    fireEvent.click(screen.getAllByRole('button', { name: 'Leave out' })[0]);
    expect(screen.getByRole('dialog').textContent).toContain('Total: 2');
    expect(button().textContent).toBe(before);
    fireEvent.click(screen.getByRole('button', { name: 'Leave out 2 rows' }));
    expect(button().textContent).toBe('Import 0 items');
    expect(screen.getAllByText(/^Left out with/).length).toBeGreaterThan(0);
  });
});

describe('bulk import left-out summary', () => {
  it('keeps one line, lists the choice, and asks before putting all back', async () => {
    await mountAt('/admin/products/bulk-import/j1');
    fireEvent.click(await find('New collar'));
    fireEvent.click(screen.getAllByRole('button', { name: 'Leave out' })[0]);
    fireEvent.click(screen.getByRole('button', { name: 'Leave out 2 rows' }));
    expect(screen.getByText('2 rows left out, from 1 choice.')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'View: Left out' }));
    expect(screen.getByRole('button', { name: /^Put back / })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Put all back' }));
    fireEvent.click(screen.getAllByRole('button', { name: 'Put all back' }).at(-1));
    expect(screen.queryByText(/rows left out/)).toBeNull();
  });
});
