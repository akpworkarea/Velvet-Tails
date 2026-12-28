// Write a newsletter: preview, test to yourself, send to subscribers.
import React, { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { useSelector } from 'react-redux';
import { Undo2, Redo2 } from 'lucide-react';
import api, { errMsg } from '@/services/api';
import useFetch from '@/hooks/useFetch';
import { toast } from '@/utils/toast';
import { PageHeader, Btn, Alert, ConfirmDialog } from '../ui/kit';
import Field from '../ui/Field';
import { inputCls } from '../ui/helpers';
import * as store from './draftStore';
import MessageEditor from './MessageEditor';
import ImageField from './ImageField';
import PicturePanel from './PicturePanel';
import HoverActions from './HoverActions';
import uploadPicture from './uploadPicture';
import { inlinePictures, toAddress, MAX_IMAGES, withOptions, pictureOptions, describeChange } from '@/utils/newsletterFormat';
import { cn } from '@/utils/cn';

// what was test-sent in this visit; kept here so switching tabs does not forget it
const tested = new Set();
const isUrl = (v) => /^https?:\/\/\S+$/i.test(v.trim());
const STATUS = { saving: 'Saving…', saved: 'Saved to drafts', error: 'Not saved yet, retrying…', idle: '' };

export default function NewsletterCompose({ onSent }) {
  const draft = useSyncExternalStore(store.subscribe, store.getSnapshot);
  const f = draft.fields;
  const userId = useSelector((s) => s.auth.user?.email);
  const [preview, setPreview] = useState('');
  const [mode, setMode] = useState('edit'); // phone and tablet: edit | preview
  const [selected, setSelected] = useState(null); // picture being edited: { area, at }
  const [progress, setProgress] = useState(null);
  const editor = useRef(null);
  const fileInput = useRef(null);
  const wanted = useRef(null); // where the chosen files should go
  const [error, setError] = useState('');
  const [busy, setBusy] = useState('');
  const [confirm, setConfirm] = useState(null);
  const { data: quota } = useFetch(async () => (await api.get('/admin/newsletter/quota')).data, 'nl-quota');

  useEffect(() => {
    store.restore(userId).catch((e) => setError(errMsg(e)));
    return () => { store.flush(); }; // save at once when leaving this screen
  }, [userId]);
  // live preview: refresh shortly after typing stops; ignore late answers
  useEffect(() => {
    let live = true;
    const t = setTimeout(() => {
      api.post('/admin/newsletter/preview', draft.fields)
        .then(({ data }) => live && setPreview(data.html))
        .catch(() => {});
    }, 400);
    return () => { live = false; clearTimeout(t); };
  }, [draft.fields]);

  const set = (k) => (e) => store.edit({ [k]: e.target.value });
  const [notice, setNotice] = useState(null); // { text, label, line, area, url, redo }
  const travel = (direction) => {
    setSelected(null);
    const result = direction === 'undo' ? store.undo() : store.redo();
    if (!result) return;
    // describe the change that was taken back (undo) or repeated (redo)
    const change = direction === 'undo' ? describeChange(result.after, result.before) : describeChange(result.before, result.after);
    setMode('edit');
    setNotice({ ...change, text: `${direction === 'undo' ? 'Undone' : 'Redone'}: ${change.label}`, back: direction === 'undo' ? 'redo' : 'undo', at: Date.now() });
  };

  // Ctrl/Cmd+Z, Ctrl+Y or Shift+Ctrl+Z anywhere on this screen (the link box keeps its own)
  useEffect(() => {
    const onKey = (e) => {
      const key = e.key.toLowerCase();
      if (!(e.ctrlKey || e.metaKey) || (key !== 'z' && key !== 'y') || e.target.closest?.('[data-own-undo]')) return;
      e.preventDefault();
      travel(key === 'y' || e.shiftKey ? 'redo' : 'undo');
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  // bring the changed spot into view, make it glow, and put the cursor back in text
  useEffect(() => {
    if (!notice) return undefined;
    const show = setTimeout(() => {
      let target = document.querySelector(`[data-area="${notice.area}"]`);
      if (notice.url) {
        const picture = [...document.querySelectorAll('[data-pic] img, figure img')].find((i) => i.src.split('#')[0].endsWith(notice.url.split('/').pop()));
        target = picture?.closest('[data-pic], figure') || target;
      }
      if (notice.area === 'message' && notice.line != null) target = editor.current?.focusLine(notice.line) || target;
      else if (notice.area === 'subject' || notice.area === 'button') target?.querySelector('input')?.focus({ preventScroll: true });
      if (!target) return;
      const r = target.getBoundingClientRect();
      if (r.top < 70 || r.bottom > window.innerHeight - 80) target.scrollIntoView({ block: 'center', behavior: 'smooth' });
      const gold = '0 0 0 5px #C9B06B, 0 0 24px #C9B06B';
      target.animate?.([{ boxShadow: gold }, { boxShadow: gold, offset: 0.7 }, { boxShadow: 'none' }], { duration: 1800 });
    }, 60);
    const hide = setTimeout(() => setNotice(null), 5000);
    return () => { clearTimeout(show); clearTimeout(hide); };
  }, [notice]);

  const run = async (name, work) => {
    setBusy(name);
    setError('');
    try {
      await work();
    } catch (e) {
      setError(errMsg(e));
    } finally {
      setBusy('');
    }
  };

  const sendTest = () => run('test', async () => {
    const { data } = await api.post('/admin/newsletter/test', f);
    tested.add(JSON.stringify(f));
    toast.success(`Test sent to ${data.to}`);
  });
  const askToSend = () => run('send', async () => {
    setConfirm((await api.get('/admin/newsletter/quota')).data);
  });
  const send = () => run('send', async () => {
    await store.flush();
    const { data } = await api.post('/admin/newsletter/campaigns', { ...f, draftId: store.session().id });
    toast.success(`Sending to ${data.total} subscribers`);
    store.discard();
    onSent();
  });
  const inline = inlinePictures(f.message);
  const count = (f.bannerUrl ? 1 : 0) + f.images.length + inline.length;
  const room = MAX_IMAGES - count;

  /* ---------- pictures: banner, group, or "![](url)" lines in the message ---------- */
  const setLines = (change) => {
    const lines = f.message.split('\n');
    change(lines);
    return lines.join('\n');
  };
  const urlAt = ({ area, at }) => (area === 'banner' ? f.bannerUrl : area === 'group' ? f.images[at] : inline[at]?.url);
  const setUrl = ({ area, at }, url) => {
    if (area === 'banner') store.edit({ bannerUrl: url });
    else if (area === 'group') store.edit({ images: f.images.map((v, i) => (i === at ? url : v)) });
    else store.edit({ message: setLines((l) => { l[inline[at].at] = `![](${url})`; }) });
  };
  // clicking the picture whose options are open closes them
  const toggleSelected = (where) => setSelected((now) => (now && now.area === where.area && now.at === where.at ? null : where));
  const without = ({ area, at }) => {
    if (area === 'banner') return { bannerUrl: '' };
    if (area === 'group') return { images: f.images.filter((_, i) => i !== at) };
    return { message: setLines((l) => l.splice(inline[at].at, 1)) };
  };
  const remove = (where) => {
    store.edit(without(where));
    setSelected(null);
    toast.success('Picture removed. Undo brings it back.');
  };
  const makeBanner = (where) => {
    const url = withOptions(urlAt(where), { w: '', at: '' });
    const patch = { ...without(where), bannerUrl: url };
    // the old banner swaps into the group rather than disappearing
    if (f.bannerUrl) patch.images = [...(patch.images || f.images), f.bannerUrl];
    store.edit(patch);
    setSelected(null);
  };
  const toGroup = (where) => {
    store.edit({ ...without(where), images: [...f.images, withOptions(urlAt(where), { w: '', at: '' })] });
    setSelected(null);
  };
  const move = (from, to) => {
    if (from.area === 'banner') return to.area === 'group' && toGroup(from);
    if (to.area === 'banner') return makeBanner(from);
    const images = [...f.images];
    const target = Math.max(0, Math.min(to.at ?? images.length - 1, images.length - 1));
    images.splice(target, 0, ...images.splice(from.at, 1));
    store.edit({ images });
    setSelected(selected ? { area: 'group', at: target } : null); // the controls follow the picture
  };
  const moveInText = (at, step) => {
    const line = inline[at].at;
    const lines = f.message.split('\n');
    let to = line + step;
    while (to >= 0 && to < lines.length && !lines[to].trim()) to += step; // jump over blank lines
    if (to < 0 || to >= lines.length) return;
    lines.splice(to, 0, ...lines.splice(line, 1));
    store.edit({ message: lines.join('\n') });
    setSelected({ area: 'text', at: inlinePictures(lines.join('\n')).findIndex((p) => p.at === to) });
  };

  const upload = (files, to) => {
    const pictures = files.filter((file) => file.type.startsWith('image/'));
    if (!pictures.length) return setError('Choose a picture file');
    const space = to.replace ? 1 : to.area === 'banner' ? Math.min(1, room) : room;
    const batch = pictures.slice(0, Math.max(space, 0));
    const target = store.session(); // the pictures belong to this draft even if you move away
    run('image', async () => {
      const urls = [];
      try {
        for (const [i, file] of batch.entries()) {
          setProgress({ n: i + 1, total: batch.length, percent: 0 });
          urls.push(await uploadPicture(file, (percent) => setProgress({ n: i + 1, total: batch.length, percent })));
        }
      } finally {
        setProgress(null);
        // keep whatever did upload, even if a later one failed
        if (urls.length) place(urls, to, target);
      }
      if (pictures.length > batch.length) setError(`Only ${MAX_IMAGES} pictures fit in one newsletter.`);
    });
  };
  const place = (urls, to, target) => {
    const now = target.fields;
    if (to.replace) {
      if (to.area === 'banner') store.edit({ bannerUrl: urls[0] }, target);
      else if (to.area === 'group') store.edit({ images: now.images.map((v, i) => (i === to.at ? urls[0] : v)) }, target);
      else {
        const lines = now.message.split('\n');
        const line = inlinePictures(now.message)[to.at]?.at;
        if (line != null) lines[line] = `![](${urls[0]})`;
        store.edit({ message: lines.join('\n') }, target);
      }
    } else if (to.area === 'banner') store.edit({ bannerUrl: urls[0] }, target);
    else if (to.area === 'group') store.edit({ images: [...now.images, ...urls] }, target);
    else if (editor.current && store.session() === target) editor.current.insertPictures(urls, to.mark);
    else store.edit({ message: [now.message, ...urls.map((u) => `![](${u})`)].filter(Boolean).join('\n') }, target);
  };
  const choose = (to) => {
    wanted.current = to;
    fileInput.current.multiple = !to.replace && to.area !== 'banner';
    fileInput.current.click();
  };

  const panel = selected && urlAt(selected) && (() => {
    const where = selected;
    const { area, at } = where;
    const url = urlAt(where);
    const options = pictureOptions(url);
    const main = [];
    if (!(area === 'banner' && f.bannerShape === 'original')) main.push({ id: 'crop', label: 'Crop' });
    main.push({ id: 'replace', label: 'Replace', run: () => choose({ ...where, replace: true }) });
    if (area !== 'banner') main.push({ id: 'banner', label: 'Make banner', run: () => makeBanner(where) });
    else main.push({ id: 'group', label: 'To group', run: () => toGroup(where) });
    if (area === 'text') main.push({ id: 'group', label: 'To group', run: () => toGroup(where) });
    main.push({ id: 'delete', label: 'Delete', danger: true, run: () => remove(where) });

    const moves = [];
    if (area === 'group') {
      moves.push({ id: 'left', label: 'Move left', disabled: at === 0, run: () => move(where, { area, at: at - 1 }) });
      moves.push({ id: 'right', label: 'Move right', disabled: at === f.images.length - 1, run: () => move(where, { area, at: at + 1 }) });
    }
    if (area === 'text') {
      moves.push({ id: 'up', label: 'Up', run: () => moveInText(at, -1) }, { id: 'down', label: 'Down', run: () => moveInText(at, 1) });
      if (options.w === 'half') {
        const sides = ['left', '', 'right'];
        const now = sides.indexOf(options.at || '');
        moves.push({ id: 'left', label: 'Left', disabled: now === 0, run: () => setUrl(where, withOptions(url, { at: sides[now - 1] })) });
        moves.push({ id: 'right', label: 'Right', disabled: now === 2, run: () => setUrl(where, withOptions(url, { at: sides[now + 1] })) });
      }
    }
    const sizes = area === 'text' ? [
      { id: 'full', label: 'Full width', on: options.w !== 'half', run: () => setUrl(where, withOptions(url, { w: '', at: '' })) },
      { id: 'half', label: 'Half', on: options.w === 'half', run: () => setUrl(where, withOptions(url, { w: 'half' })) },
    ] : [];

    return (
      <PicturePanel
        key={`${area}-${selected.crop ? 'crop' : ''}`} // a sub-menu stays open while a picture moves
        startCropping={!!selected.crop}
        where={where}
        title={area === 'banner' ? 'Banner' : area === 'group' ? `Picture ${at + 1}` : 'Picture in the message'}
        url={url}
        ratio={area === 'group' ? '1:1' : area === 'banner' ? f.bannerShape : '2:1'}
        rows={[main, moves, sizes].filter((r) => r.length)}
        onKeep={(keep) => setUrl(where, withOptions(url, { keep }))}
        onClose={() => setSelected(null)}
      />
    );
  })();

  const now = confirm ? Math.min(confirm.subscribed, confirm.remaining) : 0;
  const confirmText = !confirm ? '' : confirm.limit === 0
    ? `Send to ${confirm.subscribed} subscribers? The daily limit is 0, so nothing goes out until you raise it.`
    : `Send to ${confirm.subscribed} subscribers? ${now} can go now${confirm.subscribed > now ? `, ${confirm.subscribed - now} later` : ''}.`;

  const hasButton = !!(f.buttonText.trim() || f.buttonUrl.trim());
  const buttonOk = !hasButton || (!!f.buttonText.trim() && isUrl(f.buttonUrl));
  const localLink = /\]\(https?:\/\/localhost/i.test(f.message.replace(/^!\[\].*$/gm, '')) || /\/\/localhost/i.test(f.buttonUrl);
  const checks = [
    [!!f.subject.trim(), 'Subject added', 'Add a subject'],
    [!!f.message.trim() && f.message.length <= 10000, 'Message added', f.message.length > 10000 ? 'Message is too long' : 'Write a message'],
    [buttonOk, hasButton ? 'Button has text and a link' : 'No button', 'The button needs text and a link'],
    [tested.has(JSON.stringify(f)), 'Test sent', 'You haven’t sent a test of this version'],
    [count <= MAX_IMAGES, `${count} of ${MAX_IMAGES} pictures`, `Too many pictures: ${count} of ${MAX_IMAGES}`],
    [!localLink, 'Links can be opened by customers', 'A link points to localhost: customers can’t open it'],
  ];
  const ready = [0, 1, 2, 4].every((i) => checks[i][0]);

  const actions = (
    <div className="grid grid-cols-2 sm:flex gap-2 sm:justify-end">
      <Btn variant="outline" onClick={sendTest} busy={busy === 'test'} disabled={!!busy || !ready}>Send test</Btn>
      <Btn onClick={askToSend} busy={busy === 'send'} disabled={!!busy || !ready || !quota?.subscribed}>
        {quota ? `Send to ${quota.subscribed}` : 'Send'}
      </Btn>
    </div>
  );
  const toggle = (items, value, onPick, className) => (
    <div className={cn('grid grid-cols-2 gap-1.5', className)}>
      {items.map(([v, label]) => (
        <Btn key={v} size="sm" variant={value === v ? 'primary' : 'outline'} aria-pressed={value === v} onClick={() => onPick(v)}>{label}</Btn>
      ))}
    </div>
  );

  return (
    <>
      <PageHeader title="Write a" accent="newsletter">
        {quota && `${quota.subscribed} subscribers · ${quota.used} of ${quota.limit} sent in the last 24 hours`}
      </PageHeader>
      {error && <Alert tone="error" className="mb-4">{error}</Alert>}

      <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
        <span className="flex flex-wrap items-center gap-2">
          <Btn variant="outline" size="sm" aria-label="Undo" title="Undo (Ctrl+Z)" onClick={() => travel('undo')} disabled={!!busy || !draft.past.length}>
            <Undo2 className="w-4 h-4" aria-hidden="true" />
          </Btn>
          <Btn variant="outline" size="sm" aria-label="Redo" title="Redo (Ctrl+Y)" onClick={() => travel('redo')} disabled={!!busy || !draft.future.length}>
            <Redo2 className="w-4 h-4" aria-hidden="true" />
          </Btn>
          <Btn variant="outline" size="sm" onClick={store.startNew} disabled={!!busy}>New newsletter</Btn>
          <span role="status" className="text-xs text-velvet-muted">{STATUS[draft.status]}</span>
        </span>
        <div className="hidden xl:block">{actions}</div>
      </div>

      {toggle([['edit', 'Edit'], ['preview', 'Preview']], mode, setMode, 'xl:hidden mb-4')}

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_420px] items-start">
        <fieldset disabled={busy === 'send'} className={cn('space-y-4 min-w-0', mode === 'preview' && 'hidden xl:block')}>
          <div data-area="subject" className="rounded-console">
            <Field label="Subject">
              <input className={inputCls} maxLength={150} value={f.subject} onChange={set('subject')} />
            </Field>
          </div>
          <ImageField
            banner={f.bannerUrl}
            shape={f.bannerShape}
            images={f.images}
            layout={f.imageLayout}
            room={room}
            progress={progress}
            selected={selected}
            onSelect={toggleSelected}
            onAdd={(area) => choose({ area })}
            onDropFiles={(files, area) => upload(files, { area })}
            onMove={move}
            onChange={(patch) => store.edit(patch)}
          />
          <MessageEditor
            ref={editor}
            value={f.message}
            onChange={(message) => store.edit({ message })}
            canAddPicture={room > 0 && !progress}
            onAddPicture={() => choose({ area: 'text', mark: editor.current.mark() })}
            onPickPicture={(at) => (at == null ? setSelected(null) : toggleSelected({ area: 'text', at }))}
            picked={selected?.area === 'text' ? selected.at : -1}
          />
          <input
            ref={fileInput}
            type="file"
            accept="image/*"
            hidden
            aria-label="Upload image"
            onChange={(e) => {
              const files = [...e.target.files];
              e.target.value = '';
              if (files.length) upload(files, wanted.current || { area: 'group' });
            }}
          />
          <div data-area="button" className="grid sm:grid-cols-[1fr_2fr] gap-4 rounded-console">
            <Field label="Button text (optional)">
              <input className={inputCls} maxLength={40} value={f.buttonText} onChange={set('buttonText')} placeholder="Shop now" />
            </Field>
            <Field label="Button link">
              <input
                className={inputCls}
                value={f.buttonUrl}
                onChange={set('buttonUrl')}
                onBlur={() => { const full = toAddress(f.buttonUrl); if (full && full !== f.buttonUrl) store.edit({ buttonUrl: full }); }}
                placeholder="velvettails.com/shop"
              />
            </Field>
          </div>
          <ul className="rounded-console border border-velvet-line bg-white p-3 text-[13px] space-y-1" aria-label="Checklist before sending">
            {checks.map(([ok, good, bad]) => (
              <li key={good} className={ok ? 'text-emerald-800' : 'text-amber-800 font-bold'}>{ok ? `✓ ${good}` : `! ${bad}`}</li>
            ))}
          </ul>
        </fieldset>

        <section aria-label="Live preview" className={cn('min-w-0 xl:sticky xl:top-4', mode === 'edit' && 'hidden xl:block')}>
          <div className="rounded-console border border-velvet-line bg-white overflow-hidden">
            <div className="p-3.5 border-b border-velvet-line">
              <p className="text-[11px] font-extrabold uppercase text-velvet-muted">Preview</p>
              <p className="mt-1 font-extrabold break-words">{f.subject || 'Your subject'}</p>
              <p className="text-xs text-velvet-muted">The Velvet Tails · to you</p>
            </div>
            <iframe title="Newsletter preview" sandbox="allow-same-origin" srcDoc={preview} className="block w-full h-[640px] bg-white" />
          </div>
        </section>
      </div>

      <div className="xl:hidden mt-4">{actions}</div>

      {panel}
      <HoverActions
        selected={selected}
        canCrop={({ area }) => !(area === 'banner' && f.bannerShape === 'original')}
        onCrop={(where) => setSelected({ ...where, crop: true })}
        onReplace={(where) => choose({ ...where, replace: true })}
        onDelete={remove}
      />

      {notice && (
        <div role="status" className="fixed z-50 left-1/2 -translate-x-1/2 bottom-4 w-[calc(100%-24px)] max-w-sm flex items-center justify-between gap-3 rounded-console bg-velvet-plum text-white text-sm px-4 py-2 shadow-lg">
          {notice.text}
          <button type="button" className="font-extrabold underline min-h-[40px]" onClick={() => travel(notice.back)}>
            {notice.back === 'redo' ? 'Redo' : 'Undo'}
          </button>
        </div>
      )}

      <ConfirmDialog
        isOpen={!!confirm}
        onClose={() => setConfirm(null)}
        title="Send newsletter?"
        message={confirmText}
        confirmText="Send"
        onConfirm={() => { setConfirm(null); send(); }}
      />
    </>
  );
}
