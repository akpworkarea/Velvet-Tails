// src/utils/toast.js – tiny event-bus toasts (usable from thunks, components, anywhere)
const emit = (type, message, opts = {}) => {
  if (!message) return;
  window.dispatchEvent(new CustomEvent('vt:toast', { detail: { id: Date.now() + Math.random(), type, message, ...opts } }));
};
export const toast = {
  success: (m, o) => emit('success', m, o),
  error: (m, o) => emit('error', m, o),
  info: (m, o) => emit('info', m, o),
};
export default toast;
