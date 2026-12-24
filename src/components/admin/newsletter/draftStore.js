// The newsletter being written. Lives outside React, so switching tabs or screens keeps the text,
// and saves it to the server shortly after typing stops.
import api from '@/services/api';

export const EMPTY = { subject: '', message: '', images: [], imageLayout: 'stack', imageBanner: true, buttonText: '', buttonUrl: '' };
const hasText = (f) => !!(f.images.length || [f.subject, f.message, f.buttonText, f.buttonUrl].some((v) => v.trim()));
export const pick = (d) => ({
  ...Object.fromEntries(Object.keys(EMPTY).map((k) => [k, d[k] ?? EMPTY[k]])),
  // records saved before multiple images
  images: d.images?.length ? d.images : d.imageUrl ? [d.imageUrl] : [],
});
const listeners = new Set();
let owner = null;
let current;

const newSession = (draft, loaded = true) => ({
  id: draft?.id || null,
  fields: draft ? pick(draft) : EMPTY,
  status: draft ? 'saved' : 'idle',
  dirty: false,
  loaded, // false only until we have looked for a draft on the server
  queue: Promise.resolve(),
  timer: null,
});
current = newSession(null, false);

let snapshot = { ...current };
const emit = () => {
  snapshot = { ...current };
  listeners.forEach((l) => l());
};
export const subscribe = (l) => {
  listeners.add(l);
  return () => listeners.delete(l);
};
export const getSnapshot = () => snapshot;

/** Saves run one after another per draft, so one draft is never created twice. */
const save = (session) => {
  clearTimeout(session.timer);
  session.queue = session.queue.then(async () => {
    if (!session.dirty || (!session.id && !hasText(session.fields))) return;
    session.dirty = false;
    session.status = 'saving';
    emit();
    try {
      let res;
      if (session.id) {
        res = await api.put(`/admin/newsletter/drafts/${session.id}`, session.fields).catch((e) => {
          if (e.response?.status !== 404) throw e;
          return api.post('/admin/newsletter/drafts', session.fields); // deleted elsewhere: keep the text
        });
      } else {
        res = await api.post('/admin/newsletter/drafts', session.fields);
      }
      session.id = res.data.draft.id;
      session.status = session.dirty ? 'saving' : 'saved';
    } catch {
      session.dirty = true;
      session.status = 'error';
      session.timer = setTimeout(() => save(session), 5000);
    }
    emit();
  });
  return session.queue;
};

export const flush = () => save(current);
export const session = () => current;

export const edit = (patch, target = current) => {
  target.fields = { ...target.fields, ...patch };
  target.dirty = true;
  target.status = 'saving';
  clearTimeout(target.timer);
  target.timer = setTimeout(() => save(target), 800);
  emit();
};

/** Start a blank newsletter; the one being written stays in Drafts. */
export const startNew = () => {
  save(current);
  current = newSession();
  emit();
};

export const openDraft = (draft) => {
  if (draft.id === current.id) return; // what is on screen is newer than the list
  save(current);
  current = newSession(draft);
  emit();
};

/** Forget the text on screen (it was sent or deleted). */
export const discard = () => {
  clearTimeout(current.timer);
  current.dirty = false;
  current = newSession();
  emit();
};

/** Call when Write opens: after a page reload it brings back the latest draft. */
export const restore = async (userId) => {
  if (owner !== userId) {
    owner = userId;
    clearTimeout(current.timer);
    current = newSession(null, false);
    emit();
  }
  const target = current;
  if (target.loaded) {
    if (target.dirty) save(target);
    return;
  }
  const { data } = await api.get('/admin/newsletter/drafts');
  // the admin may already have started typing
  if (current !== target || target.dirty || target.id) return;
  current = newSession(data.drafts[0]);
  emit();
};

// closing or reloading the page before the save has finished would lose the last words
window.addEventListener('beforeunload', (e) => {
  if (current.dirty || current.status === 'saving') {
    e.preventDefault();
    e.returnValue = '';
  }
});
