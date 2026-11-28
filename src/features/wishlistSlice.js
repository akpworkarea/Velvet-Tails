// src/features/wishlistSlice.js
// Logged-in: server wishlist (ids loaded once to colour every heart, full items for the page).
// Guest:     ids in localStorage, merged after login. POST/DELETE are idempotent → optimistic UI + rollback.
import { createSlice, createAsyncThunk, createSelector } from '@reduxjs/toolkit';
import api, { errMsg } from '@/services/api.js';
import { readGuestWishlist, writeGuestWishlist, clearGuestWishlist } from '@/utils/guestStore.js';

const isAuthed = (getState) => !!getState().auth?.isAuthenticated;

export const fetchWishlistIds = createAsyncThunk('wishlist/ids', async (_, { getState, rejectWithValue }) => {
  if (!isAuthed(getState)) return null;
  try {
    const { data } = await api.get('/wishlist/ids');
    return data.ids || [];
  } catch (e) {
    return rejectWithValue(errMsg(e));
  }
});

export const fetchWishlistItems = createAsyncThunk('wishlist/items', async (_, { rejectWithValue }) => {
  try {
    const { data } = await api.get('/wishlist');
    return data.items || [];
  } catch (e) {
    return rejectWithValue(errMsg(e));
  }
});

/** Guest hearts → account (once, after login) */
export const mergeGuestWishlist = createAsyncThunk('wishlist/merge', async (_, { rejectWithValue }) => {
  try {
    const local = readGuestWishlist();
    if (local.length) {
      await api.post('/wishlist/merge', { productIds: local });
      clearGuestWishlist();
    }
    const { data } = await api.get('/wishlist/ids');
    return data.ids || [];
  } catch (e) {
    return rejectWithValue(errMsg(e));
  }
});

export const toggleWishlist = createAsyncThunk('wishlist/toggle', async (productId, { getState, dispatch, rejectWithValue }) => {
  const wished = getState().wishlist.ids.includes(productId);
  // optimistic
  dispatch(wishlistSlice.actions.setOne({ id: productId, on: !wished }));

  if (!isAuthed(getState)) {
    writeGuestWishlist(getState().wishlist.ids);
    return { id: productId, on: !wished };
  }
  try {
    if (wished) await api.delete(`/wishlist/${productId}`);
    else await api.post(`/wishlist/${productId}`);
    return { id: productId, on: !wished };
  } catch (e) {
    dispatch(wishlistSlice.actions.setOne({ id: productId, on: wished })); // roll back
    return rejectWithValue(errMsg(e));
  }
});

const wishlistSlice = createSlice({
  name: 'wishlist',
  initialState: { ids: readGuestWishlist(), items: [], itemsLoaded: false, loading: false, error: null },
  reducers: {
    setOne: (state, { payload: { id, on } }) => {
      const has = state.ids.includes(id);
      if (on && !has) state.ids.push(id);
      if (!on && has) state.ids = state.ids.filter((x) => x !== id);
      if (!on) state.items = state.items.filter((p) => p._id !== id);
    },
    resetWishlist: (state) => {
      state.ids = [];
      state.items = [];
      state.itemsLoaded = false;
    },
    clearWishlistError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchWishlistIds.fulfilled, (state, { payload }) => {
        if (payload) state.ids = payload;
      })
      .addCase(mergeGuestWishlist.fulfilled, (state, { payload }) => {
        state.ids = payload;
      })
      .addCase(fetchWishlistItems.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchWishlistItems.fulfilled, (state, { payload }) => {
        state.loading = false;
        state.items = payload;
        state.itemsLoaded = true;
      })
      .addCase(fetchWishlistItems.rejected, (state, { payload }) => {
        state.loading = false;
        state.error = payload;
      })
      .addCase(toggleWishlist.rejected, (state, { payload }) => {
        state.error = payload || null;
      });
  },
});

export const { resetWishlist, clearWishlistError } = wishlistSlice.actions;

const selIds = (state) => state.wishlist?.ids || [];
export const selectWishlistIds = selIds;
export const selectWishlistCount = (state) => selIds(state).length;
export const selectIsWished = (state, id) => selIds(state).includes(id);
export const selectWishlistSet = createSelector([selIds], (ids) => new Set(ids));

export default wishlistSlice.reducer;
