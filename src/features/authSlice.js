// src/features/authSlice.js
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api, {
  errMsg,
  setAccessToken,
  setSessionFlag,
  hasSessionFlag,
  refreshAccessToken,
} from '@/services/api.js';
import { syncAfterLogin } from './sessionSync.js';
import { fetchCart, resetCart } from './cartSlice.js';
import { fetchWishlistIds, resetWishlist } from './wishlistSlice.js';

/** Store a fresh session (token in memory, flag in localStorage), then sync cart/wishlist */
const startSession = async ({ user, accessToken }, dispatch) => {
  setAccessToken(accessToken);
  setSessionFlag(true);
  dispatch(authSlice.actions.setUser(user));
  await dispatch(syncAfterLogin());
};

/* ── boot sequence (guide §10.1) ──────────────────────────────────────── */
export const bootstrapSession = createAsyncThunk('auth/bootstrap', async (_, { dispatch }) => {
  // Skip the refresh call entirely for visitors who never logged in (failed refreshes count against the limiter)
  if (!hasSessionFlag()) return null;
  try {
    await refreshAccessToken();
    const { data } = await api.get('/auth/me');
    dispatch(authSlice.actions.setUser(data.user));
    dispatch(fetchCart());
    dispatch(fetchWishlistIds());
    return data.user;
  } catch {
    setAccessToken(null);
    setSessionFlag(false);
    return null;
  }
});

export const register = createAsyncThunk('auth/register', async (body, { rejectWithValue }) => {
  try {
    const { data } = await api.post('/auth/register', { ...body, email: body.email.trim().toLowerCase() });
    return data;
  } catch (e) {
    return rejectWithValue(errMsg(e, 'Registration failed'));
  }
});

export const login = createAsyncThunk('auth/login', async (credentials, { dispatch, rejectWithValue }) => {
  try {
    const { data } = await api.post('/auth/login', { ...credentials, email: credentials.email.trim().toLowerCase() });
    await startSession(data, dispatch);
    return data;
  } catch (e) {
    // Login errors are HTTP 400, not 401 (guide §13.1)
    if (e.response?.data?.requiresVerification) {
      return rejectWithValue({
        message: e.response.data.error,
        requiresVerification: true,
        email: e.response.data.email,
      });
    }
    return rejectWithValue(errMsg(e, 'Login failed'));
  }
});

export const verifyEmail = createAsyncThunk('auth/verifyEmail', async (token, { dispatch, rejectWithValue }) => {
  try {
    const { data } = await api.get('/auth/verify-email', { params: { token } });
    if (data.accessToken && data.user) await startSession(data, dispatch);
    return data;
  } catch (e) {
    return rejectWithValue(errMsg(e, 'Verification failed. Please try again.'));
  }
});

export const resendVerification = createAsyncThunk('auth/resendVerification', async (email, { rejectWithValue }) => {
  try {
    const { data } = await api.post('/auth/resend-verification', { email: email.trim().toLowerCase() });
    return data;
  } catch (e) {
    return rejectWithValue(errMsg(e, 'Failed to resend verification email'));
  }
});

export const forgotPassword = createAsyncThunk('auth/forgotPassword', async (email, { rejectWithValue }) => {
  try {
    const { data } = await api.post('/auth/forgot-password', { email: email.trim().toLowerCase() });
    return data.message;
  } catch (e) {
    return rejectWithValue(errMsg(e));
  }
});

export const resetPassword = createAsyncThunk('auth/resetPassword', async ({ token, password }, { dispatch, rejectWithValue }) => {
  try {
    const { data } = await api.post('/auth/reset-password', { token, password });
    if (data.accessToken && data.user) await startSession(data, dispatch);
    return data;
  } catch (e) {
    return rejectWithValue(errMsg(e));
  }
});

export const logout = createAsyncThunk('auth/logout', async (_, { dispatch }) => {
  try {
    await api.post('/auth/logout');
  } catch {
    /* the cookie may already be gone – we still log out locally */
  }
  dispatch(authSlice.actions.clearSession());
  dispatch(resetCart());
  dispatch(resetWishlist());
});

export const updateProfile = createAsyncThunk('auth/updateProfile', async (body, { rejectWithValue }) => {
  try {
    const { data } = await api.patch('/auth/me', body);
    return data.user;
  } catch (e) {
    return rejectWithValue(errMsg(e));
  }
});

export const changePassword = createAsyncThunk('auth/changePassword', async (body, { rejectWithValue }) => {
  try {
    const { data } = await api.post('/auth/change-password', body);
    // every other device is signed out and the OLD token is now invalid – keep the new one
    if (data.accessToken) setAccessToken(data.accessToken);
    return data.message || 'Password changed.';
  } catch (e) {
    return rejectWithValue(errMsg(e));
  }
});

// legacy name still used in places
export const getCurrentUser = bootstrapSession;

const initialState = {
  user: null,
  isAuthenticated: false,
  isLoading: false,
  error: null,
  isInitialized: false,
  registrationSuccess: false,
  registrationMessage: '',
  requiresVerification: false,
  verificationEmail: '',
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setUser: (state, { payload }) => {
      state.user = payload;
      state.isAuthenticated = !!payload;
      state.isInitialized = true;
    },
    clearSession: (state) => {
      setAccessToken(null);
      setSessionFlag(false);
      state.user = null;
      state.isAuthenticated = false;
      state.isInitialized = true;
    },
    clearError: (state) => {
      state.error = null;
      state.requiresVerification = false;
      state.verificationEmail = '';
    },
    clearRegistrationState: (state) => {
      state.registrationSuccess = false;
      state.registrationMessage = '';
    },
    // kept for old callers
    setCredentials: (state, { payload }) => {
      state.user = payload.user;
      state.isAuthenticated = true;
      state.isInitialized = true;
      if (payload.accessToken) {
        setAccessToken(payload.accessToken);
        setSessionFlag(true);
      }
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(bootstrapSession.fulfilled, (state, { payload }) => {
        state.isInitialized = true;
        state.isAuthenticated = !!payload;
        state.user = payload;
      })
      .addCase(bootstrapSession.rejected, (state) => {
        state.isInitialized = true;
      });

    builder
      .addCase(register.pending, (state) => {
        state.isLoading = true;
        state.error = null;
        state.registrationSuccess = false;
      })
      .addCase(register.fulfilled, (state, { payload }) => {
        state.isLoading = false;
        state.registrationSuccess = !!payload.requiresVerification;
        state.registrationMessage = payload.message || '';
      })
      .addCase(register.rejected, (state, { payload }) => {
        state.isLoading = false;
        state.error = payload;
      });

    builder
      .addCase(login.pending, (state) => {
        state.isLoading = true;
        state.error = null;
        state.requiresVerification = false;
      })
      .addCase(login.fulfilled, (state, { payload }) => {
        state.isLoading = false;
        state.isAuthenticated = true;
        state.user = payload.user;
        state.isInitialized = true;
      })
      .addCase(login.rejected, (state, { payload }) => {
        state.isLoading = false;
        if (payload && typeof payload === 'object' && payload.requiresVerification) {
          state.error = payload.message;
          state.requiresVerification = true;
          state.verificationEmail = payload.email;
        } else {
          state.error = payload;
        }
      });

    builder
      .addCase(logout.fulfilled, () => ({ ...initialState, isInitialized: true }));

    builder
      .addCase(resendVerification.fulfilled, (state, { payload }) => {
        state.registrationMessage = payload.message;
      })
      .addCase(updateProfile.fulfilled, (state, { payload }) => {
        state.user = payload;
      })
      .addCase(verifyEmail.fulfilled, (state, { payload }) => {
        if (payload.user && payload.accessToken) {
          state.user = payload.user;
          state.isAuthenticated = true;
          state.isInitialized = true;
        }
      })
      .addCase(resetPassword.fulfilled, (state, { payload }) => {
        if (payload.user) {
          state.user = payload.user;
          state.isAuthenticated = true;
          state.isInitialized = true;
        }
      });
  },
});

export const { setUser, clearSession, clearError, clearRegistrationState, setCredentials } = authSlice.actions;

/** Drop all per-account state (used on logout and on session expiry) */
export const forceLogout = () => (dispatch) => {
  dispatch(clearSession());
  dispatch(resetCart());
  dispatch(resetWishlist());
};

export const selectIsAdmin = (state) => state.auth.isAuthenticated && state.auth.user?.role === 'admin';

export default authSlice.reducer;
