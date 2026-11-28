// src/services/api.js
// Single axios instance for the whole app (guide §1).
//  - access token lives in MEMORY only (never localStorage)
//  - refresh token is an httpOnly cookie → withCredentials everywhere
//  - 401 → one single-flight refresh, then retry the request once
//  - plain-text 429 bodies are normalised to { error } so callers can always read `error`
import axios from 'axios';

// VITE_API_URL may be "http://host:5000" or "http://host:5000/api" – accept both.
const ROOT = (import.meta.env.VITE_API_URL || 'http://localhost:5000')
  .replace(/\/+$/, '')
  .replace(/\/api$/, '');
export const API_ROOT = ROOT;
export const API_BASE = `${ROOT}/api`;

/* ── access token (memory) + session flag (localStorage) ──────────────── */
let accessToken = null;
export const setAccessToken = (t) => {
  accessToken = t || null;
};
export const getAccessToken = () => accessToken;

const SESSION_KEY = 'vt_has_session';
export const hasSessionFlag = () => {
  try {
    return localStorage.getItem(SESSION_KEY) === '1';
  } catch {
    return false;
  }
};
export const setSessionFlag = (on) => {
  try {
    if (on) localStorage.setItem(SESSION_KEY, '1');
    else localStorage.removeItem(SESSION_KEY);
  } catch {
    /* storage unavailable – ignore */
  }
};

const api = axios.create({
  baseURL: API_BASE,
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((cfg) => {
  if (accessToken) cfg.headers.Authorization = `Bearer ${accessToken}`;
  // Let the browser set the multipart boundary itself
  if (typeof FormData !== 'undefined' && cfg.data instanceof FormData) {
    delete cfg.headers['Content-Type'];
  }
  return cfg;
});

/* ── refresh (single flight) ──────────────────────────────────────────── */
let refreshing = null;
export const refreshAccessToken = () => {
  refreshing ||= axios
    .post(`${API_BASE}/auth/refresh`, {}, { withCredentials: true })
    .then(({ data }) => {
      setAccessToken(data.accessToken);
      return data.accessToken;
    })
    .finally(() => {
      refreshing = null;
    });
  return refreshing;
};

api.interceptors.response.use(
  (r) => r,
  async (err) => {
    const { response, config } = err;
    if (response && typeof response.data === 'string') {
      // 429 from express-rate-limit is plain text (guide §2)
      response.data = { error: response.data.trim() || 'Too many requests. Please try again shortly.' };
    }

    const isAuthCall = config?.url?.startsWith('/auth/');
    if (response?.status === 401 && config && !config._retried && !isAuthCall) {
      config._retried = true;
      try {
        const token = await refreshAccessToken();
        config.headers.Authorization = `Bearer ${token}`;
        return api(config);
      } catch {
        setAccessToken(null);
        setSessionFlag(false);
        window.dispatchEvent(new Event('auth:logout'));
      }
    }
    return Promise.reject(err);
  }
);

/** Human readable message from any axios error */
export const errMsg = (e, fallback = 'Something went wrong. Please try again.') => {
  const d = e?.response?.data;
  if (typeof d === 'string' && d) return d;
  return d?.error || d?.message || (e?.response ? fallback : 'Network error. Please check your connection.');
};

/** errMsg + the server's `details` / `message` (PayU & Shiprocket put the useful reason there) */
export const errDetail = (e, fallback) => {
  const d = e?.response?.data;
  const base = errMsg(e, fallback);
  const extra = [d?.details, d?.message].find((x) => typeof x === 'string' && x && x !== base);
  return extra ? `${base}: ${extra}` : base;
};

/** Blob endpoints (invoices) hide their JSON error inside the blob */
export const blobErrMsg = async (e) => {
  try {
    const d = e?.response?.data;
    if (d instanceof Blob) return JSON.parse(await d.text()).error || 'Download failed';
  } catch {
    /* fall through */
  }
  return errMsg(e, 'Download failed');
};

/** GET a PDF with the auth header and save it */
export const downloadPdf = async (path, filename) => {
  const res = await api.get(path, { responseType: 'blob' });
  const url = URL.createObjectURL(res.data);
  const a = Object.assign(document.createElement('a'), { href: url, download: filename });
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};

export default api;
