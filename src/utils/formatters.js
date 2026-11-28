// Convert paise to rupees for display
const INR = new Intl.NumberFormat('en-IN', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export const formatPrice = (paise) => {
  if (paise == null || Number.isNaN(Number(paise))) return '₹0.00';
  return `₹${INR.format(Number(paise) / 100)}`;
};

// Convert rupees to paise for API
export const toPaise = (rupees) => {
  return Math.round(rupees * 100);
};

// Format date
export const formatDate = (date) => {
  if (!date) return '';
  return new Date(date).toLocaleDateString('en-IN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
};

// Format date and time
export const formatDateTime = (date) => {
  if (!date) return '';
  return new Date(date).toLocaleString('en-IN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

/* ── money helpers for the admin forms (guide §0 rule 2) ───────────────── */
// Admin REQUESTS are rupees, RESPONSES are paise. Always convert at the form boundary.
export const paiseToRupees = (paise) =>
  paise === null || paise === undefined || paise === '' || Number.isNaN(Number(paise))
    ? ''
    : String(Math.round(Number(paise)) / 100);

export const rupeesToNumber = (rupees) => {
  if (rupees === '' || rupees === null || rupees === undefined) return null;
  const n = Number(rupees);
  return Number.isFinite(n) ? n : null;
};

/** `YYYY-MM-DD` strings are already in the store's timezone – never run them through Date() */
export const formatDateOnly = (ymd) => {
  if (!ymd || typeof ymd !== 'string') return '';
  const [y, m, d] = ymd.split('-').map(Number);
  if (!y || !m || !d) return ymd;
  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${d} ${MONTHS[m - 1]}`;
};

export const initialsOf = (name = '') =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((s) => s[0].toUpperCase())
    .join('');
