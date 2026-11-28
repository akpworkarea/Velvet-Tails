// src/features/cartSlice.js
// Logged-in: the server owns the cart – every endpoint returns a full CartView, so we just replace state.
// Guest:     cart lives in localStorage and is merged after login (guide §10.3).
// Components read `selectCart` – one shape for both.
import { createSlice, createAsyncThunk, createSelector } from '@reduxjs/toolkit';
import api, { errMsg } from '@/services/api.js';
import {
  readGuestCart,
  writeGuestCart,
  clearGuestCart,
  readGuestPromo,
  writeGuestPromo,
  clearGuestPromo,
  lineKey,
  readFreeShipping,
  writeFreeShipping,
} from '@/utils/guestStore.js';

const isAuthed = (getState) => !!getState().auth?.isAuthenticated;
const persistGuest = (guest) => writeGuestCart(guest.map(({ ...g }) => g));

/* ── guest cart → CartView ────────────────────────────────────────────── */
export const buildGuestView = (guest = [], promoCode = '') => {
  const mk = (g) => {
    const snap = g.snapshot || {};
    const fee = g.personalization?.lines?.length ? snap.personalizationFee || 0 : 0;
    const unit = (snap.unitPrice || 0) + fee;
    return {
      id: g.key,
      productId: g.productId,
      variantId: g.variantId || null,
      slug: snap.slug,
      title: snap.title || 'Product',
      eyebrow: snap.eyebrow || '',
      image: snap.image || null,
      color: snap.color || null,
      size: snap.size || null,
      sizeRange: snap.sizeRange || null,
      variantLabel: snap.variantLabel || null,
      highlights: [],
      badges: snap.badges || [],
      personalization: g.personalization?.lines?.length
        ? { lines: g.personalization.lines, text: g.personalization.lines.join(' • '), fee }
        : null,
      qty: g.quantity,
      available: snap.available || 99,
      unitPrice: unit,
      originalUnitPrice: snap.originalUnitPrice || null,
      lineTotal: unit * g.quantity,
      issues: [],
      canCheckout: true,
      savedForLater: !!g.saved,
    };
  };
  const all = guest.map(mk);
  const items = all.filter((l) => !l.savedForLater);
  const saved = all.filter((l) => l.savedForLater);
  const subtotal = items.reduce((t, l) => t + l.lineTotal, 0);
  const threshold = readFreeShipping();
  return {
    items,
    saved,
    summary: {
      subtotal,
      discount: 0,
      tax: 0,
      shippingCost: 0,
      total: subtotal,
      savings: 0,
      itemCount: items.length,
      freeShippingThreshold: threshold,
      amountToFreeShipping: Math.max(0, threshold - subtotal),
      qualifiesForFreeShipping: threshold > 0 && subtotal >= threshold,
      freeShippingProgress: threshold ? Math.min(100, Math.round((subtotal / threshold) * 100)) : 0,
      estimated: true, // tax/shipping/discount are only known after login
    },
    promo: promoCode ? { code: promoCode, applied: false, pending: true, message: 'Applied when you sign in' } : null,
    canCheckout: items.length > 0,
    itemCount: items.length,
    savedCount: saved.length,
    isGuest: true,
  };
};

/* ── thunks ───────────────────────────────────────────────────────────── */
const guard = (fn) => async (arg, thunk) => {
  try {
    return await fn(arg, thunk);
  } catch (e) {
    return thunk.rejectWithValue(errMsg(e));
  }
};

export const fetchCart = createAsyncThunk(
  'cart/fetch',
  guard(async (_, { getState }) => {
    if (!isAuthed(getState)) return null;
    const { data } = await api.get('/cart');
    return data;
  })
);

/**
 * product: ProductCard/ProductDetail, variant: Variant|null,
 * personalization: { lines: [] }|null
 */
export const addToCart = createAsyncThunk(
  'cart/add',
  guard(async ({ product, variant = null, quantity = 1, personalization = null }, { getState }) => {
    const lines = (personalization?.lines || []).map((l) => l.trim()).filter(Boolean);
    const pers = lines.length ? { lines } : null;

    if (isAuthed(getState)) {
      const body = { productId: product._id, quantity };
      if (variant?.id) body.variantId = variant.id;
      if (pers) body.personalization = pers;
      const { data } = await api.post('/cart/items', body);
      return { view: data };
    }

    // guest: store locally with a display-only snapshot
    const guest = [...getState().cart.guest.map((g) => ({ ...g }))];
    const variantId = variant?.id || null;
    const key = lineKey({ productId: product._id, variantId, personalization: pers });
    const available = variant?.available ?? product.inventory ?? 99;
    const existing = guest.find((g) => g.key === key);
    if (existing) {
      existing.quantity = Math.min(existing.quantity + quantity, available || 99);
      existing.saved = false;
    } else {
      guest.push({
        key,
        productId: product._id,
        variantId,
        quantity: Math.min(quantity, available || 99),
        personalization: pers,
        snapshot: {
          title: product.title,
          slug: product.slug,
          eyebrow: product.brandLine || '',
          image: product.images?.[0]?.url || null,
          unitPrice: variant?.price ?? product.price,
          originalUnitPrice: variant?.originalPrice || product.originalPrice || null,
          personalizationFee: pers ? product.personalization?.fee || 0 : 0,
          variantLabel: variant?.label || null,
          color: variant?.color?.name || null,
          size: variant?.size?.label || null,
          sizeRange: variant?.size?.range || null,
          available,
          badges: product.badges || [],
        },
      });
    }
    persistGuest(guest);
    return { guest };
  })
);

export const setLineQuantity = createAsyncThunk(
  'cart/setQty',
  guard(async ({ id, quantity }, { getState }) => {
    if (isAuthed(getState)) {
      const { data } = await api.patch(`/cart/items/${id}`, { quantity });
      return { view: data };
    }
    let guest = getState().cart.guest.map((g) => ({ ...g }));
    guest = quantity <= 0 ? guest.filter((g) => g.key !== id) : guest.map((g) => (g.key === id ? { ...g, quantity } : g));
    persistGuest(guest);
    return { guest };
  })
);

export const setLineEngraving = createAsyncThunk(
  'cart/setEngraving',
  guard(async ({ id, lines }, { getState }) => {
    if (isAuthed(getState)) {
      const { data } = await api.patch(`/cart/items/${id}`, { personalization: { lines } });
      return { view: data };
    }
    const guest = getState().cart.guest.map((g) => (g.key === id ? { ...g, personalization: lines.length ? { lines } : null } : { ...g }));
    persistGuest(guest);
    return { guest };
  })
);

export const removeLine = createAsyncThunk(
  'cart/remove',
  guard(async (id, { getState }) => {
    if (isAuthed(getState)) {
      const { data } = await api.delete(`/cart/items/${id}`);
      return { view: data };
    }
    const guest = getState().cart.guest.filter((g) => g.key !== id).map((g) => ({ ...g }));
    persistGuest(guest);
    return { guest };
  })
);

const toggleSaved = (saved) =>
  guard(async (id, { getState }) => {
    if (isAuthed(getState)) {
      const { data } = await api.post(`/cart/items/${id}/${saved ? 'save-for-later' : 'move-to-cart'}`);
      return { view: data };
    }
    const guest = getState().cart.guest.map((g) => ({ ...g, saved: g.key === id ? saved : g.saved }));
    persistGuest(guest);
    return { guest };
  });
export const saveForLater = createAsyncThunk('cart/save', toggleSaved(true));
export const moveToCart = createAsyncThunk('cart/move', toggleSaved(false));

export const applyPromo = createAsyncThunk(
  'cart/applyPromo',
  guard(async (code, { getState }) => {
    if (isAuthed(getState)) {
      const { data } = await api.post('/cart/promo', { code });
      return { view: data };
    }
    // guests: remember the code, it is validated for real after login
    writeGuestPromo(code.trim().toUpperCase());
    return { guestPromo: code.trim().toUpperCase() };
  })
);

export const removePromo = createAsyncThunk(
  'cart/removePromo',
  guard(async (_, { getState }) => {
    if (isAuthed(getState)) {
      const { data } = await api.delete('/cart/promo');
      return { view: data };
    }
    clearGuestPromo();
    return { guestPromo: '' };
  })
);

export const clearCart = createAsyncThunk(
  'cart/clear',
  guard(async (_, { getState }) => {
    if (isAuthed(getState)) {
      const { data } = await api.delete('/cart');
      return { view: data };
    }
    clearGuestCart();
    return { guest: [] };
  })
);

/** Called once after every login / verify-email / reset-password */
export const mergeGuestCart = createAsyncThunk(
  'cart/merge',
  guard(async (_, { getState }) => {
    const local = getState().cart.guest;
    if (!local.length) {
      const { data } = await api.get('/cart');
      return { view: data, skipped: [] };
    }
    const { data } = await api.post('/cart/merge', {
      items: local.map(({ productId, variantId, quantity, personalization }) => ({
        productId,
        variantId: variantId || undefined,
        quantity,
        personalization: personalization || undefined,
      })),
      discountCode: readGuestPromo() || undefined,
    });
    clearGuestCart();
    clearGuestPromo();
    const { skipped = [], ...view } = data;
    return { view, skipped, merged: true };
  })
);

/* ── slice ────────────────────────────────────────────────────────────── */
const initialState = {
  view: null, // server CartView (logged in)
  guest: readGuestCart(),
  guestPromo: readGuestPromo(),
  loaded: false,
  loading: false,
  pending: 0, // in-flight mutations (disable buttons)
  error: null,
  notice: null, // e.g. "2 items could not be added"
};

const apply = (state, payload) => {
  if (!payload) return;
  if (payload.view) {
    state.view = payload.view;
    writeFreeShipping(payload.view.summary?.freeShippingThreshold);
  }
  if (payload.guest) state.guest = payload.guest;
  if ('guestPromo' in payload) state.guestPromo = payload.guestPromo;
};

const MUTATIONS = [addToCart, setLineQuantity, setLineEngraving, removeLine, saveForLater, moveToCart, applyPromo, removePromo, clearCart];

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    // logout: server cart is gone, guest cart starts empty
    resetCart: (state) => {
      state.view = null;
      state.loaded = false;
      state.error = null;
      state.notice = null;
    },
    clearCartError: (state) => {
      state.error = null;
    },
    clearCartNotice: (state) => {
      state.notice = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCart.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchCart.fulfilled, (state, { payload }) => {
        state.loading = false;
        state.loaded = true;
        if (payload) state.view = payload;
        if (payload) writeFreeShipping(payload.summary?.freeShippingThreshold);
      })
      .addCase(fetchCart.rejected, (state, { payload }) => {
        state.loading = false;
        state.loaded = true;
        state.error = payload || null;
      })
      .addCase(mergeGuestCart.fulfilled, (state, { payload }) => {
        apply(state, payload);
        state.guest = [];
        state.guestPromo = '';
        state.loaded = true;
        if (payload.skipped?.length) {
          state.notice = `${payload.skipped.length} item${payload.skipped.length > 1 ? 's' : ''} from your guest cart could not be added.`;
        }
      })
      .addCase(mergeGuestCart.rejected, (state, { payload }) => {
        state.error = payload || null;
      });

    MUTATIONS.forEach((thunk) => {
      builder
        .addCase(thunk.pending, (state) => {
          state.pending += 1;
          state.error = null;
        })
        .addCase(thunk.fulfilled, (state, { payload }) => {
          state.pending = Math.max(0, state.pending - 1);
          apply(state, payload);
        })
        .addCase(thunk.rejected, (state, { payload }) => {
          state.pending = Math.max(0, state.pending - 1);
          state.error = payload || 'Could not update your cart.';
        });
    });
  },
});

export const { resetCart, clearCartError, clearCartNotice } = cartSlice.actions;

/* ── selectors ────────────────────────────────────────────────────────── */
const EMPTY = buildGuestView([], '');
export const selectCart = createSelector(
  [(s) => !!s.auth?.isAuthenticated, (s) => s.cart.view, (s) => s.cart.guest, (s) => s.cart.guestPromo],
  (authed, view, guest, promo) => (authed ? view || EMPTY : buildGuestView(guest, promo))
);
export const selectCartItems = (state) => selectCart(state).items;
export const selectCartItemCount = (state) =>
  selectCart(state).items.reduce((t, l) => t + (l.qty || 0), 0);
export const selectCartBusy = (state) => state.cart.pending > 0;
export const selectCartError = (state) => state.cart.error;

export default cartSlice.reducer;
