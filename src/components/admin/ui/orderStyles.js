// Static Plum Console status pill classes and allowed order transitions; exports: { orderStatusCls, paymentStatusCls, statusLabel, NEXT_STATUS, toneCls }.
const BASE = 'inline-flex items-center rounded-full border font-extrabold uppercase tracking-wide';

const ORDER = {
  pending:
    "bg-white border-dashed border-velvet-plum text-velvet-plum before:content-['…'] before:mr-1",
  confirmed:
    "bg-velvet-lavender text-velvet-purple border-velvet-plum before:content-['•'] before:mr-1",
  processing:
    "bg-velvet-lavender-deep text-velvet-purple-dark border-velvet-plum before:content-['•'] before:mr-1",
  shipped:
    "bg-velvet-golden text-velvet-plum border-velvet-plum before:content-['→'] before:mr-1",
  delivered:
    "bg-velvet-purple text-white border-velvet-purple before:content-['✓'] before:mr-1",
  cancelled:
    "bg-white border-dashed border-velvet-plum text-velvet-plum line-through before:content-['✕'] before:mr-1",
};

const PAYMENT = {
  pending:
    "bg-white border-dashed border-velvet-plum text-velvet-plum before:content-['…'] before:mr-1",
  paid:
    "bg-velvet-lavender text-velvet-purple border-velvet-plum before:content-['✓'] before:mr-1",
  failed:
    "bg-velvet-golden text-velvet-plum border-velvet-plum before:content-['!'] before:mr-1",
  verification_failed:
    "bg-velvet-golden text-velvet-plum border-velvet-plum before:content-['!'] before:mr-1",
  refunded:
    "bg-velvet-lavender border-dashed border-velvet-plum text-velvet-plum before:content-['↺'] before:mr-1",
};

const FALLBACK = 'border bg-velvet-lavender/60 text-velvet-muted border-velvet-line';

export const orderStatusCls = (s) => `${BASE} ${ORDER[s] || FALLBACK}`;
export const paymentStatusCls = (s) => `${BASE} ${PAYMENT[s] || FALLBACK}`;
export const statusLabel = (s = '') => s.replace(/_/g, ' ').replace(/^./, (c) => c.toUpperCase());

// Allowed admin transitions (guide §9.2). `shipped` is reached through the Ship button, not by hand.
export const NEXT_STATUS = { confirmed: ['processing', 'cancelled'], shipped: ['delivered'] };

// Generic tone -> static Plum Console classes (for legacy getStatusColor() helpers and tone callers)
const TONES = {
  yellow:
    "border bg-velvet-golden text-velvet-plum border-velvet-plum before:content-['!'] before:mr-1",
  amber:
    "border bg-velvet-golden text-velvet-plum border-velvet-plum before:content-['!'] before:mr-1",
  orange:
    "border bg-velvet-golden text-velvet-plum border-velvet-plum before:content-['!'] before:mr-1",
  blue:
    "border bg-velvet-lavender text-velvet-purple border-velvet-plum before:content-['•'] before:mr-1",
  indigo:
    "border bg-velvet-lavender-deep text-velvet-purple-dark border-velvet-plum before:content-['•'] before:mr-1",
  purple:
    "border bg-velvet-lavender-deep text-velvet-purple-dark border-velvet-plum before:content-['•'] before:mr-1",
  green:
    "border bg-velvet-purple text-white border-velvet-purple before:content-['✓'] before:mr-1",
  red:
    "border bg-white border-dashed border-velvet-plum text-velvet-plum before:content-['✕'] before:mr-1",
  gray: FALLBACK,
};

export const toneCls = (name) => TONES[name] || FALLBACK;
