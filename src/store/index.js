import { configureStore } from '@reduxjs/toolkit';
import authReducer from '@/features/authSlice.js';
import discountsReducer from '@/features/discountsSlice.js';
import taxReducer from '@/features/taxSlice.js';
import cartReducer from '@/features/cartSlice.js';
import ordersReducer from '@/features/ordersSlice.js';
import adminOrdersReducer from '@/features/adminOrdersSlice.js';
import paymentsReducer from '@/features/paymentsSlice.js';
import refundsReducer from '@/features/refundsSlice.js';
import returnsReducer from '@/features/returnsSlice.js';
import wishlistReducer from '../features/wishlistSlice';
export const store = configureStore({
  reducer: {
    auth: authReducer,
    discounts: discountsReducer,
    tax: taxReducer,
    cart: cartReducer,
    orders: ordersReducer,
    adminOrders: adminOrdersReducer,
    payments: paymentsReducer,
    refunds: refundsReducer,
    returns: returnsReducer,
    wishlist: wishlistReducer,
  },
  devTools: Boolean(import.meta.env.DEV)
});

export default store;
