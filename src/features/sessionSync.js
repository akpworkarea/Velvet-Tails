// src/features/sessionSync.js
// After EVERY successful login / verify-email / reset-password (guide §10.3):
// merge the guest cart + wishlist into the account, then load the account's cart + hearts.
import { createAsyncThunk } from '@reduxjs/toolkit';
import { mergeGuestCart } from './cartSlice.js';
import { mergeGuestWishlist } from './wishlistSlice.js';

export const syncAfterLogin = createAsyncThunk('session/sync', async (_, { dispatch }) => {
  await Promise.allSettled([dispatch(mergeGuestCart()), dispatch(mergeGuestWishlist())]);
});
