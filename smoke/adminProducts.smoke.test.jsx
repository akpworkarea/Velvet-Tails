import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor, cleanup, within } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';

const state = { calls: [], puts: [], posts: [] };
const card = (n, extra = {}) => ({ _id: `p${n}`, productCode: `VT-000${n}`, title: `Product ${n}`, isActive: true, image: null, price: 49900, inventory: 10, variantCount: 0, petType: { name: 'Dogs' }, category: { name: 'Collars' }, ...extra });
const ALL = [card(1), card(2, { isActive: false, productCode: 'HID-2', title: 'Hidden Two' }), card(3)];

vi.mock('@/services/api.js', async (orig) => {
  const real = await orig();
  const ok = (data) => Promise.resolve({ data, status: 200, headers: {} });
  const get = (url, cfg = {}) => {
    const params = cfg.params || {};
    state.calls.push(['get', url, params]);
    if (url === '/admin/products') {
      if (params.ids) return ok({ items: String(params.ids).split(',').filter((i) => i !== 'gone').map((i) => ALL.find((p) => p._id === i)).filter(Boolean) });
      let items = ALL.filter((p) => (params.status === 'inactive' ? !p.isActive : params.status === 'active' ? p.isActive : true));
      if (params.q) items = items.filter((p) => `${p.title} ${p.productCode}`.toLowerCase().includes(String(params.q).toLowerCase()));
      return ok({ items, total: items.length, page: 1, totalPages: 1, counts: { all: 3, active: 2, inactive: 1 } });
    }
    if (url === '/admin/products/p2') return ok({ product: { ...card(2, { isActive: false, productCode: 'HID-2', title: 'Hidden Two' }), description: 'A long enough description', images: [{ url: 'https://x/y.jpg', publicId: 'pid' }], petType: { _id: 'pt1', name: 'Dogs' }, category: { _id: 'c1', name: 'Collars' }, relatedProducts: [card(1), card(3)], tags: [], badges: [], highlights: [], sections: [] } });
    if (url === '/admin/catalog/pet-types') return ok({ petTypes: [{ _id: 'pt1', name: 'Dogs' }] });
    if (url === '/admin/catalog/categories') return ok({ categories: [{ _id: 'c1', name: 'Collars' }] });
    if (/^\/admin\/products\/[^/]+\/variants$/.test(url)) return ok({ variants: [], productInventory: 0 });
    return Promise.reject({ response: { status: 404, data: { error: `unmocked ${url}` } } });
  };
  const send = (kind) => (url, body) => { state[kind].push([url, body]); return ok({ product: { _id: 'p9' } }); };
  return { ...real, default: { get, post: send('posts'), put: send('puts'), delete: () => ok({}) } };
});

beforeEach(() => {
  cleanup();
  state.calls.length = 0; state.puts.length = 0; state.posts.length = 0;
  window.scrollTo = () => {};
  URL.createObjectURL = () => 'blob:x'; URL.revokeObjectURL = () => {};
});

describe('admin product list', () => {
  it('shows active AND inactive products with their codes, and the tabs filter them', async () => {
    const { default: AdminProducts } = await import('@/components/admin/AdminProducts.jsx');
    render(<MemoryRouter><AdminProducts /></MemoryRouter>);
    expect((await screen.findAllByText('Hidden Two')).length).toBeGreaterThan(0);
    expect(screen.getAllByText('HID-2').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Inactive').length).toBeGreaterThan(0);
    expect(screen.getByText(/3 products · 2 active · 1 inactive/)).toBeTruthy();
    expect(screen.queryByPlaceholderText('Product ID')).toBeNull();

    fireEvent.click(screen.getByRole('tab', { name: /Inactive/ }));
    await waitFor(() => expect(state.calls.some(([, u, p]) => u === '/admin/products' && p.status === 'inactive')).toBe(true));
    await waitFor(() => expect(screen.queryAllByText('Product 1').length).toBe(0));
    expect(screen.getAllByText('Hidden Two').length).toBeGreaterThan(0);
  });

  it('searches by code', async () => {
    const { default: AdminProducts } = await import('@/components/admin/AdminProducts.jsx');
    render(<MemoryRouter><AdminProducts /></MemoryRouter>);
    await screen.findAllByText('Hidden Two');
    fireEvent.change(screen.getByLabelText(/Search products by name or product code/), { target: { value: 'hid-2' } });
    fireEvent.click(screen.getByRole('button', { name: 'Search' }));
    await waitFor(() => expect(state.calls.some(([, u, p]) => u === '/admin/products' && p.q === 'hid-2')).toBe(true));
    await waitFor(() => expect(screen.queryAllByText('Product 1').length).toBe(0));
  });
});

describe('product picker', () => {
  const Harness = ({ start = [], max = 12, exclude }) => {
    const [ids, setIds] = React.useState(start);
    return (
      <>
        <ProductPickerLazy ids={ids} onChange={setIds} max={max} excludeId={exclude} label="Related" />
        <output data-testid="ids">{ids.join(',')}</output>
      </>
    );
  };
  let ProductPickerLazy;
  beforeEach(async () => { ProductPickerLazy = (await import('@/components/admin/ui/ProductPicker.jsx')).default; });

  it('finds a product by code, adds it, and does not offer it twice', async () => {
    render(<Harness />);
    const input = screen.getByRole('combobox');
    fireEvent.focus(input);
    fireEvent.change(input, { target: { value: 'hid' } });
    const option = await screen.findByRole('option', { name: /Hidden Two/ });
    expect(within(option).getByText('Inactive')).toBeTruthy();
    fireEvent.click(option);
    expect(screen.getByTestId('ids').textContent).toBe('p2');
    expect(screen.getByRole('list', { name: 'Selected products' })).toBeTruthy();
    fireEvent.change(input, { target: { value: 'hid' } });
    await waitFor(() => expect(screen.getByRole('option', { name: /Hidden Two/ }).getAttribute('aria-selected')).toBe('true'));
  });

  it('reorders and removes', async () => {
    render(<Harness start={['p1', 'p3']} />);
    await screen.findByText('Product 3');
    fireEvent.click(screen.getByRole('button', { name: 'Move Product 3 up' }));
    expect(screen.getByTestId('ids').textContent).toBe('p3,p1');
    fireEvent.click(screen.getByRole('button', { name: 'Remove Product 3' }));
    expect(screen.getByTestId('ids').textContent).toBe('p1');
  });

  it('shows a product that no longer exists so it can be removed', async () => {
    render(<Harness start={['gone']} />);
    expect(await screen.findByText('This product no longer exists')).toBeTruthy();
  });

  it('stops at the maximum', async () => {
    render(<Harness start={['p1', 'p3']} max={2} />);
    await screen.findByText('Product 3');
    expect(screen.getByRole('combobox').disabled).toBe(true);
  });

  it('does not offer the product being edited', async () => {
    render(<Harness exclude="p1" />);
    fireEvent.focus(screen.getByRole('combobox'));
    await screen.findByRole('option', { name: /Product 3/ });
    expect(screen.queryByRole('option', { name: /Product 1/ })).toBeNull();
  });
});

describe('product form', () => {
  const mount = async (path) => {
    const { default: AdminProductForm } = await import('@/components/admin/AdminProductForm.jsx');
    return render(
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path="/admin/products/new" element={<AdminProductForm />} />
          <Route path="/admin/products/:id/edit" element={<AdminProductForm />} />
          <Route path="/admin/products" element={<p>list</p>} />
        </Routes>
      </MemoryRouter>
    );
  };

  it('new product: the code is optional and the screen says it is generated', async () => {
    await mount('/admin/products/new');
    const field = await screen.findByLabelText(/Product code \(optional\)/);
    expect(field.disabled).toBe(false);
    expect(field.getAttribute('placeholder')).toMatch(/Auto-generated/);
    expect(screen.getByText(/one is made for you/)).toBeTruthy();
    expect(screen.getByText(/can't be changed after you create/)).toBeTruthy();
  });

  it('new product: a typed VT- code is refused before anything is sent', async () => {
    await mount('/admin/products/new');
    fireEvent.change(await screen.findByLabelText(/Title/), { target: { value: 'Brand new thing' } });
    fireEvent.change(screen.getByLabelText(/Description/), { target: { value: 'A long enough description' } });
    fireEvent.change(screen.getByLabelText(/Product code \(optional\)/), { target: { value: 'vt-0007' } });
    fireEvent.change(screen.getByLabelText(/^Price/), { target: { value: '499' } });
    fireEvent.change(screen.getByLabelText(/Animal/), { target: { value: 'pt1' } });
    fireEvent.submit(document.querySelector('form'));
    expect((await screen.findByRole('alert')).textContent).toMatch(/VT-/);
    expect(state.posts.length).toBe(0);
  });

  it('edit: opens an INACTIVE product through the admin endpoint, with the code locked', async () => {
    await mount('/admin/products/p2/edit');
    const field = await screen.findByDisplayValue('HID-2');
    expect(field.readOnly || field.disabled).toBe(true);
    expect(screen.getByRole('button', { name: 'Copy product code' })).toBeTruthy();
    expect(state.calls.some(([, u]) => u === '/admin/products/p2')).toBe(true);
    expect(state.calls.some(([, u]) => u === '/products/p2')).toBe(false);
  });

  it('edit: related products are loaded and sent back on save (not erased)', async () => {
    await mount('/admin/products/p2/edit');
    await screen.findByDisplayValue('HID-2');
    expect(await screen.findByText('Product 1')).toBeTruthy();
    expect(screen.getByText('Product 3')).toBeTruthy();
    fireEvent.submit(document.querySelector('form'));
    await waitFor(() => expect(state.puts.length).toBe(1));
    const fd = state.puts[0][1];
    expect(JSON.parse(fd.get('relatedProducts'))).toEqual(['p1', 'p3']);
    expect(fd.get('productCode')).toBeNull();
  });
});
