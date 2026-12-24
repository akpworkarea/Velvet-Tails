// src/services/catalogApi.js – every PUBLIC read endpoint (guide §6)
import api from './api.js';

// Small TTL cache for rarely-changing responses (the server caches them too)
const cache = new Map();
const cached = (key, ttl, loader) => {
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < ttl) return hit.promise;
  const promise = loader().catch((e) => {
    cache.delete(key);
    throw e;
  });
  cache.set(key, { at: Date.now(), promise });
  return promise;
};

const get = async (url, params, signal) => (await api.get(url, { params, signal })).data;

export const getMenu = () => cached('menu', 60_000, () => get('/catalog/menu'));
export const getPets = () => cached('pets', 60_000, () => get('/catalog/pets'));
export const getPet = (slug) => get(`/catalog/pets/${slug}`);
export const getCategory = (pet, slug) => get(`/catalog/pets/${pet}/categories/${slug}`);

export const getProducts = (params, signal) => get('/products', params, signal);
export const getProduct = (idOrSlug, signal) => get(`/products/${idOrSlug}`, undefined, signal);
export const getRelated = (idOrSlug, limit = 8) => get(`/products/${idOrSlug}/related`, { limit });
export const getReviews = (idOrSlug, params) => get(`/products/${idOrSlug}/reviews`, params);

export const getCollections = (params) => cached(`col:${JSON.stringify(params || {})}`, 60_000, () => get('/collections', params));
export const getCollection = (slug, params, signal) => get(`/collections/${slug}`, params, signal);

export const getHome = () => cached('home', 60_000, () => get('/content/home'));
export const getBanners = (placement) => cached(`ban:${placement}`, 60_000, () => get('/content/banners', { placement }));

export const getPopularSearches = (limit = 8) => cached(`pop:${limit}`, 60_000, () => get('/search/popular', { limit }));
export const getSuggestions = (q, limit = 5, signal) => get('/search/suggest', { q, limit }, signal);

export const getPublicDiscounts = () => get('/discounts');

export const postNewsletter = async (email, source = 'storefront') =>
  (await api.post('/newsletter/subscribe', { email: email.trim().toLowerCase(), source, website: '' })).data;

export const postContact = (body) => api.post('/contact', { ...body, website: '' });
export const postTrack = (orderNumber, email) =>
  api.post('/track', { orderNumber: orderNumber.trim(), email: email.trim().toLowerCase() });

export const joinWaitlist = (body) => api.post('/waitlist', body);

/* ── newsletter: logged-in calls use their own protected routes (account email only) ── */
export const getMyNewsletter = async () => (await api.get('/newsletter/me')).data;
export const subscribeMe = (source) => api.post('/newsletter/me/subscribe', { source });
export const unsubscribeMe = () => api.post('/newsletter/me/unsubscribe');
export const requestUnsubscribeLink = (email) =>
  api.post('/newsletter/unsubscribe-request', { email: email.trim().toLowerCase() });
