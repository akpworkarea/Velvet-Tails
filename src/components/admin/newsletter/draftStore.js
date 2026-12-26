// The newsletter being written. Lives outside React, so switching tabs or screens keeps the text,
// and saves it to the server shortly after typing stops.
import api from '@/services/api';

export const EMPTY = {
  subject: '', message: '', bannerUrl: '', bannerShape: '2:1', images: [], imageLayout: 'stack', buttonText: '', buttonUrl: '',
};
const hasText = (f) => !!(f.bannerUrl || f.images.length || [f.subject, f.message, f.buttonText, f.buttonUrl].some((v) => v.trim()));
export const pick = (d) => {
  const f = Object.fromEntries(Object.keys(EMPTY).map((k) => [k, d[k] ?? EMPTY[k]]));
  // older records: one image, or a "grid" whose first picture was the banner
  f.images = d.images?.length ? d.images : d.imageUrl ? [d.imageUrl] : [];
  if (f.imageLayout === 'grid') {
    f.imageLayout = 'two';
    if (!f.bannerUrl && d.imageBanner !== false && f.images.length) {
      [f.bannerUrl, ...f.images] = f.images;
      f.bannerShape = 'original';
    }
  }
  return f;
};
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
  past: [], // undo history of this newsletter, kept while you move around the admin
  future: [],
  burst: { key: '', at: 0 },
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

const change = (target, fields) => {
  target.fields = fields;
  target.dirty = true;
  target.status = 'saving';
  clearTimeout(target.timer);
  target.timer = setTimeout(() => save(target), 800);
  emit();
};

const TYPED = ['subject', 'message', 'buttonText', 'buttonUrl'];
const pictureLines = (text) => (text.match(/^!\[\]\(.*\)$/gm) || []).join();

/** Every change can be undone. A burst of typing in one box counts as one step. */
export const edit = (patch, target = current) => {
  const before = target.fields;
  const keys = Object.keys(patch).filter((k) => patch[k] !== before[k]);
  if (!keys.length) return;
  const key = keys.length === 1 && TYPED.includes(keys[0])
    && !(keys[0] === 'message' && pictureLines(before.message) !== pictureLines(patch.message)) ? keys[0] : '';
  const now = Date.now();
  if (!(key && key === target.burst.key && now - target.burst.at < 1000)) {
    target.past = [...target.past.slice(-99), before];
  }
  target.burst = { key, at: now };
  target.future = [];
  change(target, { ...before, ...patch });
};

const step = (from, to) => {
  if (!current[from].length) return null;
  current[to] = [...current[to], current.fields];
  const fields = current[from][current[from].length - 1];
  current[from] = current[from].slice(0, -1);
  current.burst = { key: '', at: 0 };
  const before = current.fields;
  change(current, fields);
  return { before, after: fields };
};
export const undo = () => step('past', 'future');
export const redo = () => step('future', 'past');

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
