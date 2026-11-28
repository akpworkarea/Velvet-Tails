// src/utils/guestStore.js
// Guests keep a cart + wishlist in localStorage and merge it after login (guide §10.3).
const CART = 'vt_guest_cart';
const PROMO = 'vt_guest_promo';
const WISH = 'vt_guest_wishlist';
const FREE_SHIP = 'vt_free_ship_threshold';

const read = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
};
const write = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* ignore */
  }
};
const drop = (key) => {
  try {
    localStorage.removeItem(key);
  } catch {
    /* ignore */
  }
};

export const readGuestCart = () => {
  const list = read(CART, []);
  return Array.isArray(list) ? list.filter((l) => l && l.productId && l.quantity > 0) : [];
};
export const writeGuestCart = (list) => write(CART, list);
export const clearGuestCart = () => drop(CART);

export const readGuestPromo = () => read(PROMO, '') || '';
export const writeGuestPromo = (code) => (code ? write(PROMO, code) : drop(PROMO));
export const clearGuestPromo = () => drop(PROMO);

export const readGuestWishlist = () => {
  const list = read(WISH, []);
  return Array.isArray(list) ? list : [];
};
export const writeGuestWishlist = (ids) => write(WISH, ids);
export const clearGuestWishlist = () => drop(WISH);

// The free-shipping threshold only comes from the server's cart summary.
// Remember the last value so guests can still see the progress bar.
export const readFreeShipping = () => Number(read(FREE_SHIP, 0)) || 0;
export const writeFreeShipping = (paise) => paise > 0 && write(FREE_SHIP, paise);

/** stable key for identical guest lines (same product + variant + engraving) */
export const lineKey = ({ productId, variantId, personalization }) =>
  [productId, variantId || '', (personalization?.lines || []).join('|')].join('::');

// Engraving rules (guide §8.1)
export const ENGRAVING_ALLOWED = /^[\p{L}\p{N} .,'’&\-•@#/()+!?:]*$/u;
