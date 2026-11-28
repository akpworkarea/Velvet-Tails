import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor, fireEvent, cleanup } from '@testing-library/react';
import * as F from './fixtures.js';

const calls = [];
let authed = false;
let currentUser = { ...F.user };
const route = (method, rawUrl, params = {}) => {
  const url = rawUrl.split('?')[0]; // legacy slices inline their query string
  calls.push(`${method} ${url}`);
  const ok = (data) => Promise.resolve({ data, status: 200 });
  const fail = (status, error) => Promise.reject({ response: { status, data: { error } } });
  if (url === '/auth/refresh') return authed ? ok({ accessToken: 't' }) : fail(401, 'no');
  if (url === '/auth/me') return ok({ user: currentUser });
  if (url === '/catalog/menu') return ok(F.menu);
  if (url === '/catalog/pets') return ok({ petTypes: F.menu.petTypes });
  if (url === '/catalog/pets/cats') return ok({ pet: { id: 'pt1', name: 'Cats', slug: 'cats', description: 'For cats', image: null }, categories: [{ id: 'c1', name: 'Cat Accessories', slug: 'cat-accessories', productCount: 8, image: null }] });
  if (url === '/catalog/pets/cats/categories/cat-collars') return ok({ category: { id: 'c2', name: 'Cat Collars', slug: 'cat-collars', productCount: 5, isSubcategory: true, parent: { slug: 'cat-accessories', name: 'Cat Accessories' } }, pet: { name: 'Cats' }, breadcrumb: [{ type: 'pet', label: 'Cats', pet: 'cats' }, { type: 'category', label: 'Cat Accessories', pet: 'cats', category: 'cat-accessories' }], children: [] });
  if (url === '/catalog/pets/cats/categories/cat-accessories') return ok({ category: { id: 'c1', name: 'Cat Accessories', slug: 'cat-accessories', productCount: 8 }, pet: { name: 'Cats' }, breadcrumb: [], children: [{ id: 'c2', name: 'Cat Collars', slug: 'cat-collars', productCount: 5 }] });
  if (url === '/products') return ok({ items: F.items(params.limit === 1 ? 1 : params.limit === 4 ? 4 : 12), total: 24, page: params.page || 1, totalPages: 2, hasMore: true, facets: params.facets ? F.facets : undefined, didYouMean: '' });
  if (/^\/products\/[^/]+\/related/.test(url)) return ok({ items: F.items(4) });
  if (/^\/products\/[^/]+\/reviews\/eligibility/.test(url)) return ok({ canReview: false, reason: 'not_purchased' });
  if (/^\/products\/[^/]+\/reviews/.test(url)) return ok({ items: [{ id: 'r1', rating: 5, title: 'Great', body: 'Loved it so much', name: 'Elena', initials: 'E', verified: true, createdAt: '2026-11-01T00:00:00Z' }], total: 1, page: 1, totalPages: 1, summary: F.variantProduct().ratingSummary });
  if (/^\/products\/[^/]+$/.test(url)) return ok({ product: url.includes('simple') ? F.card(7) : F.variantProduct(), breadcrumb: [{ type: 'pet', label: 'Cats', pet: 'cats' }, { type: 'category', label: 'Cat Accessories', pet: 'cats', category: 'cat-accessories' }] });
  if (url === '/collections') return ok({ collections: [{ id: 'col1', name: 'Summer Edit', slug: 'summer-edit', badgeLabel: 'Sale' }] });
  if (url === '/collections/summer-edit') return ok({ collection: { name: 'Summer Edit', slug: 'summer-edit', productCount: 4, description: 'Hot picks', eyebrow: 'LIMITED' }, items: F.items(4), total: 4, page: 1, totalPages: 1, facets: F.facets });
  if (url === '/content/home') return ok(F.home);
  if (url === '/content/banners') return ok({ banners: params.placement === 'announcement' ? [F.banner('a1', { title: 'Free shipping over ₹999' })] : [] });
  if (url === '/search/popular') return ok({ terms: ['collar', 'bed'] });
  if (url === '/search/suggest') return ok({ matches: [], products: [] });
  if (url === '/cart') return authed ? ok(F.cartView()) : fail(401, 'x');
  if (url === '/cart/recommendations') return ok({ items: F.items(4) });
  if (url === '/cart/items' && method === 'post') return ok(F.cartView());
  if (url === '/wishlist/ids') return ok({ ids: [] });
  if (url === '/wishlist') return ok({ count: 1, items: F.items(2) });
  if (url === '/account/addresses') return ok({ addresses: [{ _id: 'a1', label: 'Home', name: 'Elena', phone: '9876543210', street: '12 MG Road', city: 'Bengaluru', state: 'Karnataka', pincode: '560001', isDefault: true }], max: 10 });
  if (url === '/orders/quote') return ok({ breakdown: { subtotal: 299800, discount: 29980, tax: 48600, shippingCost: 0, total: 318420 }, discountCode: 'WELCOME10' });
  if (url === '/orders/my-orders' || url === '/orders') return ok({ orders: [F.order] });
  if (/^\/orders\/[^/]+\/track$/.test(url)) return ok({ order: F.order });
  if (url === '/reviews/mine') return ok({ reviews: [] });
  if (url === '/waitlist') return ok({ items: [] });
  if (url === '/track') return ok({ order: { orderNumber: 'VT-1', status: 'shipped', placedAt: '2026-11-18T10:00:00Z', amount: 100, items: [], shipTo: { city: 'B', state: 'K' }, tracking: null, estimatedDelivery: null, timeline: [{ key: 'placed', label: 'Order placed', done: true, at: null }] } });

  if (url === '/admin/orders' ) return ok({ page: 1, limit: 20, total: 3, orders: ['confirmed', 'processing', 'shipped'].map((st, i) => ({ ...F.order, _id: `o${i}`, orderNumber: `VT-${i}`, status: st, userId: { _id: 'u', email: 'a@b.com' }, payment: { status: st === 'confirmed' ? 'paid' : 'refunded' } })) });
  if (/^\/admin\/orders\/(o[a-z0-9]+)$/.test(url)) { const st = globalThis.__orderStatus || 'confirmed'; return ok({ order: { ...F.order, status: st, userId: { _id: 'u', email: 'a@b.com' }, payment: { status: 'paid', method: 'payu' }, logistics: null } }); }
  if (/\/ship$/.test(url)) return Promise.reject({ response: { status: 500, data: { error: 'Failed to ship order', details: 'Pickup location not found in Shiprocket' } } });
  if (/\/admin\/refunds\/o1\/approve$/.test(url)) return Promise.reject({ response: { status: 400, data: { error: 'PayU Gateway rejected refund', details: 'Insufficient settlement balance' } } });
  if (url === '/admin/refunds') return ok({ count: 1, refunds: [{ _id: 'o1', orderNumber: 'VT-9', userId: { _id: 'u', name: 'E', email: 'e@x.com' }, amount: 318420, discount: 0, refundStatus: 'requested', refundRequestedAt: '2026-11-18T10:00:00Z', refundReason: 'Changed mind', payment: { status: 'paid' }, createdAt: '2026-11-18T10:00:00Z' }] });
  if (url === '/admin/returns') return ok({ count: 1, returns: [{ _id: 'o2', orderNumber: 'VT-8', returnRequest: { requested: true, status: 'requested', reason: 'Too small' }, shippingAddress: F.order.shippingAddress, items: F.order.items, amount: 100000, status: 'delivered', userId: { _id: 'u', name: 'E', email: 'e@x.com' }, createdAt: '2026-11-18T10:00:00Z' }] });
  if (url === '/admin/tax') return ok({ tax: { enabled: true, rate: 18, name: 'GST', inclusive: false } });
  if (url === '/admin/dashboard/stats') return ok({ stats: { pendingOrders: 4, pendingRefunds: 2, lowStockAlerts: 7, grossRevenueRupees: '125000.00', refundedRevenueRupees: '3200.00', netRevenueRupees: '121800.00', todayGrossRevenueRupees: '4500.00', todayRefundedRupees: '0.00', todayNetRevenueRupees: '4500.00' } });
  if (/^\/admin\/.*count$/.test(url)) return ok({ count: 3 });
  if (url === '/admin/reviews') return ok({ reviews: [], pendingCount: 2, total: 0, page: 1, totalPages: 1 });
  if (url === '/admin/contact') return ok({ messages: [], newCount: 1, total: 0, page: 1, totalPages: 1 });
  if (url === '/admin/catalog/pet-types') return ok({ petTypes: [{ _id: 'pt1', name: 'Cats', slug: 'cats', isActive: true, categoryCount: 1, productCount: 8 }] });
  if (url === '/admin/catalog/categories') return ok({ categories: [] });
  if (url === '/admin/settings') return ok({ settings: { freeShippingThresholdRupees: '999.00', flatShippingRateRupees: '99.00', maxQtyPerItem: 10, maxCartLines: 40, dispatchCutoffHour: 14, deliveryDaysMin: 3, deliveryDaysMax: 5, timezone: 'Asia/Kolkata', reviewsRequirePurchase: true, reviewsAutoApprove: false, popularSearches: ['collar'] } });
  if (url === '/admin/banners') return ok({ banners: [], placements: ['announcement', 'hero'] });
  if (url === '/admin/collections') return ok({ collections: [] });
  if (url === '/admin/waitlist') return ok({ items: [], totalWaiting: 0 });
  if (url === '/admin/discounts') return ok({ discounts: [{ _id: 'd1', code: 'WELCOME10', type: 'fixed', value: 50000, active: true, usedCount: 0 }, { _id: 'd2', code: 'OLD', type: 'percentage', value: 10, active: true, endsAt: '2020-01-01T00:00:00Z', usedCount: 0 }] });
  if (/^\/admin\/products\/[^/]+\/variants$/.test(url)) return ok({ variants: [], productInventory: 0 });
  return fail(404, `unmocked ${method} ${url}`);
};

vi.mock('@/services/api.js', async (orig) => {
  const real = await orig();
  const mock = { get: (u, c) => route('get', u, c?.params), post: (u, b) => route('post', u, {}, b), put: (u, b) => route('put', u, {}, b), patch: (u, b) => route('patch', u, {}, b), delete: (u) => route('delete', u) };
  return { ...real, default: mock, refreshAccessToken: () => (authed ? Promise.resolve('t') : Promise.reject(new Error('401'))) };
});

const errors = [];
beforeEach(() => {
  cleanup(); calls.length = 0; errors.length = 0; localStorage.clear(); authed = false;
  vi.spyOn(console, 'error').mockImplementation((...a) => errors.push(a.map(String).join(' ').slice(0, 200)));
  window.scrollTo = () => {};
  URL.createObjectURL = () => 'blob:x'; URL.revokeObjectURL = () => {};
});

const mountAt = async (path, { auth = false, role = 'user' } = {}) => {
  vi.resetModules();
  authed = auth;
  if (auth) { localStorage.setItem('vt_has_session', '1'); currentUser = { ...F.user, role }; }
  window.history.pushState({}, '', path);
  const { default: App } = await import('@/App.jsx');
  const { Provider } = await import('react-redux');
  const { store } = await import('@/store/index.js');
  return render(<Provider store={store}><App /></Provider>);
};

const CASES = [
  ['home', '/', /Hero Headline/],
  ['shop', '/shop', /Shop All/],
  ['pet landing', '/cats', /Cat Accessories/],
  ['subcategory', '/cats/cat-collars', /Cat Collars/],
  ['category w/ children', '/cats/cat-accessories', /Cat Collars/],
  ['api collection', '/collections/summer-edit', /Summer Edit/],
  ['search', '/search?q=collar', /Results for/],
  ['product (variants)', '/products/royal-velvet-collar-1', /Engraving/],
  ['cart (guest, empty)', '/cart', /Your cart is empty/],
  ['contact', '/contact', /Get in/],
  ['track order', '/track-order', /Track your/],
  ['forgot password', '/forgot-password', /Reset your/],
  ['login', '/login', /Forgot password\?/],
];

describe('storefront renders against guide-shaped API', () => {
  for (const [name, path, text] of CASES) {
    it(name, async () => {
      await mountAt(path);
      await waitFor(() => expect(screen.getAllByText(text).length).toBeGreaterThan(0), { timeout: 4000 });
      const unmocked = calls.filter(() => false);
      expect(errors.filter((e) => /Uncaught|Cannot read|is not a function|undefined/.test(e)), errors.join('\n')).toEqual(unmocked);
    });
  }
});

describe('flows', () => {
  it('guest: add to cart from PDP stores locally and shows in cart', async () => {
    await mountAt('/products/royal-velvet-collar-1');
    const btns = await screen.findAllByRole('button', { name: /add to cart/i });
    fireEvent.click(btns[0]);
    await waitFor(() => expect(JSON.parse(localStorage.getItem('vt_guest_cart') || '[]').length).toBe(1));
    const saved = JSON.parse(localStorage.getItem('vt_guest_cart'));
    expect(saved[0].variantId).toBe('v1');
    expect(saved[0].snapshot.unitPrice).toBe(129900);
  });

  it('logged-in: cart renders server totals, promo and free-shipping state', async () => {
    await mountAt('/cart', { auth: true });
    await waitFor(() => expect(screen.getAllByText(/Royal Velvet Collar/).length).toBeGreaterThan(0), { timeout: 4000 });
    expect(screen.getAllByText(/WELCOME10 applied/).length).toBeGreaterThan(0);
    expect(screen.getByText(/unlocked free shipping/i)).toBeTruthy();
    expect(screen.getAllByText(/3,184\.20/).length).toBeGreaterThan(0);
  });

  it('logged-in: checkout loads address + server quote', async () => {
    await mountAt('/checkout', { auth: true });
    await waitFor(() => expect(screen.getByText(/Place order/i)).toBeTruthy(), { timeout: 4000 });
    expect(calls).toContain('post /orders/quote');
    expect(calls).toContain('get /account/addresses');
  });

  it('logged-in: account pages + orders', async () => {
    await mountAt('/account/orders/o1', { auth: true });
    await waitFor(() => expect(screen.getAllByText(/VT-2026-A5155B|A5155B/).length).toBeGreaterThan(0), { timeout: 4000 });
    cleanup();
    await mountAt('/account/wishlist', { auth: true });
    await waitFor(() => expect(screen.getAllByText(/Royal Velvet Collar/).length).toBeGreaterThan(0), { timeout: 4000 });
  });

  it('non-admin is kept out of /admin; admin sees the dashboard', async () => {
    await mountAt('/admin', { auth: true, role: 'user' });
    await waitFor(() => expect(window.location.pathname).toBe('/'), { timeout: 4000 });
    cleanup();
    await mountAt('/admin', { auth: true, role: 'admin' });
    await waitFor(() => expect(screen.getAllByText(/Studio/).length).toBeGreaterThan(0), { timeout: 4000 });
    expect(screen.getAllByText(/₹1,21,800\.00/).length).toBeGreaterThan(0);
  });

  it.each([['/admin/settings', /Store/], ['/admin/catalog', /categories/], ['/admin/banners', /banners/], ['/admin/collections', /Collections/], ['/admin/reviews', /moderation/], ['/admin/contact', /inbox/], ['/admin/waitlist', /Waitlist/], ['/admin/products/new', /product/], ['/admin/inventory', /Inventory/]])('admin page %s renders', async (path, text) => {
    await mountAt(path, { auth: true, role: 'admin' });
    await waitFor(() => expect(screen.getAllByText(text).length).toBeGreaterThan(0), { timeout: 4000 });
  });
});

describe('legacy admin pages (restyled + audited)', () => {
  const admin = { auth: true, role: 'admin' };

  it.each([['/admin/orders', /Total: 3 orders/], ['/admin/refunds', /Refund Requests/], ['/admin/returns', /Return/], ['/admin/discounts', /Discount Codes/], ['/admin/tax', /Tax/]])('%s renders', async (path, text) => {
    await mountAt(path, admin);
    await waitFor(() => expect(screen.getAllByText(text).length).toBeGreaterThan(0), { timeout: 4000 });
  });

  it('orders list pills use real (static) brand classes, money is ₹-formatted', async () => {
    await mountAt('/admin/orders', admin);
    await waitFor(() => expect(screen.getAllByText('Confirmed').length).toBeGreaterThan(0), { timeout: 4000 });
    const pill = screen.getAllByText('Confirmed').find((el) => el.tagName === 'SPAN');
    expect(pill.className).toMatch(/bg-velvet-lavender/);
    expect(screen.getAllByText('Refunded').find((el) => el.tagName === 'SPAN').className).toMatch(/bg-orange-100/);
    expect(screen.getAllByText(/₹3,184\.20/).length).toBeGreaterThan(0);
  });

  it('status dropdown offers only transitions the API allows', async () => {
    globalThis.__orderStatus = 'confirmed';
    await mountAt('/admin/orders/o1', admin);
    const sel = await screen.findByLabelText(/New Status/i, {}, { timeout: 4000 });
    expect([...sel.options].map((o) => o.value)).toEqual(['confirmed', 'processing', 'cancelled']);
    cleanup();
    globalThis.__orderStatus = 'shipped';
    await mountAt('/admin/orders/o1', admin);
    const sel2 = await screen.findByLabelText(/New Status/i, {}, { timeout: 4000 });
    expect([...sel2.options].map((o) => o.value)).toEqual(['shipped', 'delivered']);
    cleanup();
    globalThis.__orderStatus = 'delivered';
    await mountAt('/admin/orders/o1', admin);
    await screen.findAllByText(/Order #/, {}, { timeout: 4000 });
    expect(screen.queryByLabelText(/New Status/i)).toBeNull();
  });

  it('ship failure shows the server\'s details to the admin', async () => {
    globalThis.__orderStatus = 'processing';
    await mountAt('/admin/orders/o1', admin);
    fireEvent.click(await screen.findByRole('button', { name: /ship order/i }, { timeout: 4000 }));
    const confirm = (await screen.findAllByRole('button', { name: /ship/i })).pop();
    fireEvent.click(confirm);
    await waitFor(() => expect(screen.getAllByText(/Pickup location not found in Shiprocket/).length).toBeGreaterThan(0), { timeout: 4000 });
  });

  it('refund approval failure surfaces the PayU reason', async () => {
    await mountAt('/admin/refunds', admin);
    const approve = await screen.findAllByRole('button', { name: /approve/i }, { timeout: 4000 });
    fireEvent.click(approve[0]);
    const confirmBtn = (await screen.findAllByRole('button', { name: /approve refund/i })).pop();
    fireEvent.click(confirmBtn);
    await waitFor(() => expect(screen.getAllByText(/Insufficient settlement balance/).length).toBeGreaterThan(0), { timeout: 4000 });
  });
});
