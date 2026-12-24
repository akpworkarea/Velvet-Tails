// Write a newsletter: preview, test to yourself, send to subscribers.
import React, { useEffect, useState, useSyncExternalStore } from 'react';
import { useSelector } from 'react-redux';
import api, { errMsg } from '@/services/api';
import useFetch from '@/hooks/useFetch';
import { toast } from '@/utils/toast';
import { PageHeader, Btn, Alert, ConfirmDialog } from '../ui/kit';
import Field from '../ui/Field';
import { inputCls } from '../ui/helpers';
import * as store from './draftStore';
import MessageEditor from './MessageEditor';
import ImageField from './ImageField';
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
  const upload = (files, replaceAt) => {
    const target = store.session(); // the pictures belong to this draft even if you move away
    run('image', async () => {
      for (const file of files) {
        const body = new FormData();
        body.append('image', file);
        const { data } = await api.post('/admin/newsletter/image', body);
        const next = [...target.fields.images];
        if (replaceAt == null) next.push(data.url);
        else next[replaceAt] = data.url;
        store.edit({ images: next }, target);
      }
    });
  };

  const now = confirm ? Math.min(confirm.subscribed, confirm.remaining) : 0;
  const confirmText = !confirm ? '' : confirm.limit === 0
    ? `Send to ${confirm.subscribed} subscribers? The daily limit is 0, so nothing goes out until you raise it.`
    : `Send to ${confirm.subscribed} subscribers? ${now} can go now${confirm.subscribed > now ? `, ${confirm.subscribed - now} later` : ''}.`;

  const hasButton = !!(f.buttonText.trim() || f.buttonUrl.trim());
  const buttonOk = !hasButton || (!!f.buttonText.trim() && isUrl(f.buttonUrl));
  const checks = [
    [!!f.subject.trim(), 'Subject added', 'Add a subject'],
    [!!f.message.trim() && f.message.length <= 10000, 'Message added', f.message.length > 10000 ? 'Message is too long' : 'Write a message'],
    [buttonOk, hasButton ? 'Button has text and a link' : 'No button', 'The button needs text and a link starting with http'],
    [tested.has(JSON.stringify(f)), 'Test sent', 'You haven’t sent a test of this version'],
  ];
  const ready = checks.slice(0, 3).every(([ok]) => ok);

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
        <span className="flex items-center gap-3">
          <Btn variant="outline" size="sm" onClick={store.startNew} disabled={!!busy}>New newsletter</Btn>
          <span role="status" className="text-xs text-velvet-muted">{STATUS[draft.status]}</span>
        </span>
        <div className="hidden xl:block">{actions}</div>
      </div>

      {toggle([['edit', 'Edit'], ['preview', 'Preview']], mode, setMode, 'xl:hidden mb-4')}

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_420px] items-start">
        <fieldset disabled={busy === 'send'} className={cn('space-y-4 min-w-0', mode === 'preview' && 'hidden xl:block')}>
          <Field label="Subject">
            <input className={inputCls} maxLength={150} value={f.subject} onChange={set('subject')} />
          </Field>
          <ImageField
            images={f.images}
            layout={f.imageLayout}
            banner={f.imageBanner}
            uploading={busy === 'image'}
            onFiles={upload}
            onChange={(patch) => store.edit(patch)}
          />
          <MessageEditor value={f.message} onChange={(message) => store.edit({ message })} />
          <div className="grid sm:grid-cols-[1fr_2fr] gap-4">
            <Field label="Button text (optional)">
              <input className={inputCls} maxLength={40} value={f.buttonText} onChange={set('buttonText')} placeholder="Shop now" />
            </Field>
            <Field label="Button link">
              <input className={inputCls} value={f.buttonUrl} onChange={set('buttonUrl')} placeholder="https://" />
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
            <iframe title="Newsletter preview" sandbox="" srcDoc={preview} className="block w-full h-[640px] bg-white" />
          </div>
        </section>
      </div>

      <div className="xl:hidden mt-4">{actions}</div>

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
