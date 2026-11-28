// Static class names (Tailwind can't see `bg-${color}-100`, so every pill style is spelled out)
const BASE = 'inline-flex items-center rounded-full font-semibold';
const ORDER = {
  pending: 'bg-amber-100 text-amber-800',
  confirmed: 'bg-velvet-lavender text-velvet-purple',
  processing: 'bg-velvet-lavender-deep text-velvet-purple-dark',
  shipped: 'bg-sky-100 text-sky-800',
  delivered: 'bg-emerald-100 text-emerald-800',
  cancelled: 'bg-red-100 text-red-700',
};
const PAYMENT = {
  pending: 'bg-amber-100 text-amber-800',
  paid: 'bg-emerald-100 text-emerald-800',
  failed: 'bg-red-100 text-red-700',
  refunded: 'bg-orange-100 text-orange-800',
  verification_failed: 'bg-red-100 text-red-700',
};
const FALLBACK = 'bg-velvet-lavender/60 text-velvet-muted';
export const orderStatusCls = (s) => `${BASE} ${ORDER[s] || FALLBACK}`;
export const paymentStatusCls = (s) => `${BASE} ${PAYMENT[s] || FALLBACK}`;
export const statusLabel = (s = '') => s.replace(/_/g, ' ').replace(/^./, (c) => c.toUpperCase());

// Allowed admin transitions (guide §9.2). `shipped` is reached through the Ship button, not by hand.
export const NEXT_STATUS = { confirmed: ['processing', 'cancelled'], shipped: ['delivered'] };

// Generic tone → static classes (for legacy `getStatusColor()` helpers that return a colour name)
const TONES = {
  yellow: 'bg-amber-100 text-amber-800', amber: 'bg-amber-100 text-amber-800',
  blue: 'bg-velvet-lavender text-velvet-purple', indigo: 'bg-velvet-lavender-deep text-velvet-purple-dark', purple: 'bg-velvet-lavender-deep text-velvet-purple-dark',
  green: 'bg-emerald-100 text-emerald-800', red: 'bg-red-100 text-red-700', orange: 'bg-orange-100 text-orange-800', gray: FALLBACK,
};
export const toneCls = (name) => TONES[name] || FALLBACK;
