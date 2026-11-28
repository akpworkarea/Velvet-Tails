// src/utils/collections.js – link helpers for the config-driven collection page
/** `/cats/cat-accessories?q=collar#catalog` for a tile / chip / card */
export const collectionLink = (path, target = {}) => {
  const params = new URLSearchParams();
  if (target.q) params.set('q', target.q);
  const qs = params.toString();
  return `${path}${qs ? `?${qs}` : ''}#catalog`;
};

export const resolveTargets = (path, targets = []) => targets.map((t) => ({ ...t, to: collectionLink(path, t) }));
