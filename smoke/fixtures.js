// Guide-shaped fixtures for the smoke test
const img = (n) => ({ url: `https://res.cloudinary.com/demo/image/upload/v1/p${n}.jpg`, publicId: `products/p${n}`, _id: `i${n}` });
const ref = (name, slug, id) => ({ _id: id, name, slug });
export const card = (n, extra = {}) => ({
  _id: `p${n}`, title: `Royal Velvet Collar ${n}`, slug: `royal-velvet-collar-${n}`, description: 'Handcrafted velvet collar for cats.', shortDescription: 'Handcrafted in small batches',
  brandLine: 'THE VELVET TAILS ATELIER', price: 129900, priceRupees: '1299.00', originalPrice: 159900, discountPercent: 19, saveAmount: 30000, priceFrom: null,
  images: [img(n), img(n + 100)], petType: ref('Cats', 'cats', 'pt1'), category: ref('Cat Accessories', 'cat-accessories', 'c1'), subcategory: ref('Cat Collars', 'cat-collars', 'c2'),
  tags: [], badges: ['Handcrafted'], isFeatured: true, isBestseller: n % 2 === 0, isActive: true, isNewArrival: n % 3 === 0, inventory: 12, inStock: true, lowStock: false,
  hasVariants: false, variantCount: 0, swatches: [], colors: [], sizes: [], personalizable: false, rating: 4.6, reviewCount: 23, soldCount: 4, lifeStage: 'adult', material: 'Leather', ...extra,
});
export const variantProduct = () => ({
  ...card(1, { hasVariants: true, variantCount: 3, priceFrom: 129900, swatches: [{ name: 'Royal Purple', hex: '#5C3975' }, { name: 'Sage', hex: '#9CAF88' }], personalizable: true }),
  highlights: [{ label: 'Free engraving', icon: 'sparkle' }], sections: [{ key: 'materials', title: 'Materials', body: 'Vegan leather.' }],
  variants: [
    { id: 'v1', sku: 'S1', label: 'Royal Purple / M', color: { name: 'Royal Purple', hex: '#5C3975' }, size: { label: 'M', range: '8"-11"' }, price: 129900, originalPrice: 159900, inventory: 8, available: 8, inStock: true, lowStock: false, canJoinWaitlist: false, stockMessage: 'In Stock', imagePublicId: 'products/p101', image: null },
    { id: 'v2', sku: 'S2', label: 'Royal Purple / L', color: { name: 'Royal Purple', hex: '#5C3975' }, size: { label: 'L', range: '10"-13"' }, price: 139900, originalPrice: null, inventory: 0, available: 0, inStock: false, lowStock: false, canJoinWaitlist: true, stockMessage: 'Out of stock', imagePublicId: null, image: null },
    { id: 'v3', sku: 'S3', label: 'Sage / M', color: { name: 'Sage', hex: '#9CAF88' }, size: { label: 'M', range: '8"-11"' }, price: 129900, originalPrice: null, inventory: 3, available: 3, inStock: true, lowStock: true, canJoinWaitlist: false, stockMessage: 'Only 3 left', imagePublicId: null, image: null },
  ],
  options: { colors: [{ name: 'Royal Purple', hex: '#5C3975', image: null }, { name: 'Sage', hex: '#9CAF88', image: null }], sizes: [{ label: 'M', range: '8"-11"' }, { label: 'L', range: '10"-13"' }] },
  defaultVariantId: 'v1',
  personalization: { enabled: true, label: 'Engraving', maxLines: 2, maxCharsPerLine: 20, required: false, instructions: 'Shown on the tag', fee: 20000, feeRupees: '200.00' },
  ratingSummary: { average: 4.6, count: 23, breakdown: { 5: { count: 15, percent: 65 }, 4: { count: 5, percent: 22 }, 3: { count: 2, percent: 9 }, 2: { count: 1, percent: 4 }, 1: { count: 0, percent: 0 } } },
  availability: { status: 'in_stock', message: 'In Stock — ready to ship' }, canJoinWaitlist: false,
  shipping: { timezone: 'Asia/Kolkata', cutoffHour: 14, orderWithinSeconds: 15120, dispatchDay: 'today', dispatchDate: '2026-11-19', deliveryMinDays: 3, deliveryMaxDays: 5, deliveryFrom: '2026-11-22', deliveryTo: '2026-11-24' },
});
export const items = (n) => Array.from({ length: n }, (_, i) => card(i + 1));
export const facets = {
  petType: [{ slug: 'cats', name: 'Cats', count: 8 }], category: [{ slug: 'cat-accessories', name: 'Cat Accessories', count: 8 }], subcategory: [{ slug: 'cat-collars', name: 'Cat Collars', count: 5 }],
  price: { min: 49900, max: 299900 }, lifeStage: [{ value: 'adult', count: 6 }], size: [{ value: 'M', count: 3 }], material: [{ value: 'Leather', count: 4 }], color: [{ value: 'Royal Purple', count: 2 }],
  badges: { bestseller: 3, new: 2, sale: 4 }, availability: { in_stock: 8 },
};
export const menu = { petTypes: [{ id: 'pt1', name: 'Cats', slug: 'cats', categories: [{ id: 'c1', name: 'Cat Accessories', slug: 'cat-accessories', children: [{ id: 'c2', name: 'Cat Collars', slug: 'cat-collars' }] }] }, { id: 'pt2', name: 'Dogs', slug: 'dogs', categories: [{ id: 'c3', name: 'Dog Toys', slug: 'dog-toys', children: [] }] }] };
export const banner = (id, extra = {}) => ({ id, title: `Banner ${id}`, eyebrow: 'NEW', subtitle: 'Sub', body: 'Body', ctaLabel: 'Shop', ctaUrl: '/shop', image: { url: 'https://x/y.jpg' }, imageAlt: '', ...extra });
export const home = { hero: banner('h1', { title: 'Hero Headline' }), promoCarousel: [banner('p1'), banner('p2')], categoryTiles: [banner('t1', { title: 'Collars' })], homeBanners: [banner('b1')], collections: [{ id: 'col1', name: 'Summer Edit', slug: 'summer-edit', productCount: 4, image: { url: 'https://x/c.jpg' }, badgeLabel: 'Sale' }], bestsellers: items(4), newArrivals: items(4), testimonials: [{ name: 'Elena M', initials: 'EM', rating: 5, body: 'Luna adores her collar.', petName: 'Luna', petBreed: 'Persian', verified: true, product: { title: 'Collar', slug: 'c' } }] };
const line = (over = {}) => ({ id: 'l1', productId: 'p1', variantId: 'v1', slug: 'royal-velvet-collar-1', title: 'Royal Velvet Collar', eyebrow: 'ATELIER', image: 'https://x/i.jpg', color: 'Royal Purple', size: 'M', variantLabel: 'Royal Purple / M', highlights: [], badges: [], personalization: { lines: ['Luna'], text: 'Luna', fee: 20000 }, qty: 2, available: 8, unitPrice: 149900, lineTotal: 299800, issues: [], canCheckout: true, ...over });
export const cartView = (over = {}) => ({ items: [line()], saved: [], summary: { subtotal: 299800, discount: 29980, tax: 48600, shippingCost: 0, total: 318420, savings: 29980, itemCount: 1, freeShippingThreshold: 99900, amountToFreeShipping: 0, qualifiesForFreeShipping: true, freeShippingProgress: 100 }, promo: { code: 'WELCOME10', applied: true, discount: 29980, message: 'WELCOME10 applied (10% off)' }, canCheckout: true, itemCount: 1, savedCount: 0, ...over });
export const user = { id: 'u1', name: 'Elena Martinez', email: 'elena@mail.com', role: 'user', emailVerified: true };
export const order = { _id: 'o1', orderNumber: 'VT-2026-A5155B', status: 'confirmed', createdAt: '2026-11-18T10:00:00Z', amount: 318420, subtotal: 299800, discount: 29980, tax: 48600, shippingCost: 0, items: [{ _id: 'oi1', productId: 'p1', title: 'Royal Velvet Collar', qty: 2, price: 129900, personalizationFee: 20000, personalization: { lines: ['Luna'] }, image: null }], shippingAddress: { name: 'Elena', phone: '9876543210', street: '12 MG Road', city: 'Bengaluru', state: 'Karnataka', pincode: '560001' }, payment: { status: 'paid', method: 'payu', paidAt: '2026-11-18T10:01:00Z' }, refundStatus: 'none', logistics: null };
