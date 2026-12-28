// Visual message editor with one attached toolbar. Emits the light text format, never HTML.
// ref: { mark(): remembers the cursor line; insertPictures(urls, mark) }
import React, { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { Bold, List, Link2, ImagePlus } from 'lucide-react';
import { Btn } from '../ui/kit';
import { cn } from '@/utils/cn';
import api from '@/services/api';
import { toEditorHtml, fromEditor, figureHtml, toAddress } from '@/utils/newsletterFormat';

const esc = (v) => v.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const PAGES = [['Shop', '/shop'], ['New arrivals', '/new'], ['Best sellers', '/bestsellers']]; // link box shortcuts
const OFF = { bold: false, list: false, link: false, style: 'div' };
const selectCls = 'min-h-[36px] rounded-console border border-velvet-line bg-white px-2 text-xs font-bold';
const inputCls = 'w-full min-h-[40px] px-3 rounded-console border border-velvet-line text-sm';

function ProductSearch({ onPick }) {
  const [q, setQ] = useState('');
  const [items, setItems] = useState(null); // null while searching
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let live = true;
    const t = setTimeout(() => {
      setFailed(false);
      api.get('/admin/newsletter/products', { params: { q: q || undefined } })
        .then(({ data }) => live && setItems(data.items))
        .catch(() => live && setFailed(true));
    }, 300);
    return () => { live = false; clearTimeout(t); };
  }, [q]);
  return (
    <div>
      <input aria-label="Search products" placeholder="Search products" value={q} onChange={(e) => setQ(e.target.value)} className={inputCls} />
      <ul className="max-h-40 overflow-y-auto">
        {items?.map((p) => (
          <li key={p.id}>
            <button type="button" className="w-full text-left py-2 px-1 text-sm hover:underline" onClick={() => onPick(p)}>{p.title}</button>
          </li>
        ))}
      </ul>
      {failed && <p role="alert" className="text-xs text-red-700">Could not load products. Try again.</p>}
      {!failed && items && !items.length && <p className="text-xs text-velvet-muted">No product found.</p>}
    </div>
  );
}

function ToolButton({ name, icon, on, label, disabled, onPress }) {
  const Icon = icon;
  return (
    <Btn
      variant={on ? 'primary' : 'outline'}
      size="sm"
      title={name}
      aria-label={name}
      aria-pressed={on === undefined ? undefined : on}
      disabled={disabled}
      onMouseDown={(e) => e.preventDefault()}
      onClick={onPress}
    >
      <Icon className="w-4 h-4" aria-hidden="true" />
      {label && <span>{label}</span>}
    </Btn>
  );
}

const MessageEditor = forwardRef(function MessageEditor({ value, onChange, onAddPicture, onPickPicture, picked, canAddPicture }, forwarded) {
  const ref = useRef(null);
  const last = useRef(null);
  const range = useRef(null);
  const [active, setActive] = useState(OFF);
  const [box, setBox] = useState(null); // link box: { text, url, existing }
  const [products, setProducts] = useState(false);
  const [note, setNote] = useState('');

  useEffect(() => {
    if (value === last.current) return; // our own typing: leave the cursor alone
    ref.current.innerHTML = toEditorHtml(value);
    last.current = value;
  }, [value]);

  useEffect(() => {
    ref.current.querySelectorAll('figure').forEach((f, i) => f.classList.toggle('is-picked', i === picked));
  });

  const inside = () => {
    const node = window.getSelection().anchorNode;
    return !!node && ref.current.contains(node);
  };
  const linkAt = () => {
    const node = window.getSelection().anchorNode;
    const a = (node?.nodeType === 3 ? node.parentElement : node)?.closest?.('a');
    return a && ref.current.contains(a) ? a : null;
  };
  const refresh = () => {
    if (!ref.current || !inside()) return;
    const block = document.queryCommandValue('formatBlock').toLowerCase();
    const style = block === 'h3' || block === 'h4' ? block : 'div';
    setActive({
      style,
      bold: style === 'div' && document.queryCommandState('bold'),
      list: document.queryCommandState('insertUnorderedList'),
      link: !!linkAt(),
    });
    range.current = window.getSelection().getRangeAt(0).cloneRange();
  };
  useEffect(() => {
    document.addEventListener('selectionchange', refresh);
    return () => document.removeEventListener('selectionchange', refresh);
  });

  const emit = () => {
    last.current = fromEditor(ref.current);
    onChange(last.current);
  };
  /** Back to where the cursor was, or the end of the message. */
  const restore = () => {
    // already typing here: leave the cursor alone, or "bold on/off for what comes next" is lost
    if (document.activeElement === ref.current && inside()) return;
    ref.current.focus();
    let r = range.current;
    if (!r || !ref.current.contains(r.startContainer)) {
      r = document.createRange();
      r.selectNodeContents(ref.current);
      r.collapse(false);
    }
    window.getSelection().removeAllRanges();
    window.getSelection().addRange(r);
  };
  const exec = (command, arg) => {
    restore();
    document.execCommand('defaultParagraphSeparator', false, 'div');
    document.execCommand(command, false, arg);
    emit();
    refresh();
  };
  const insertLink = (text, url) => exec('insertHTML', `<a href="${esc(url)}">${esc(text)}</a>`);

  useImperativeHandle(forwarded, () => ({
    /** After Undo/Redo: put the cursor at the end of the changed line. */
    focusLine(index) {
      const lines = ref.current.querySelectorAll(':scope > :not(ul), :scope > ul > li');
      const node = lines[Math.min(index, lines.length - 1)];
      ref.current.focus({ preventScroll: true });
      if (!node || node.tagName === 'FIGURE') return node || ref.current;
      const r = document.createRange();
      r.selectNodeContents(node);
      r.collapse(false);
      window.getSelection().removeAllRanges();
      window.getSelection().addRange(r);
      return node;
    },
    mark() {
      let node = range.current?.startContainer;
      if (!node || !ref.current.contains(node) || node === ref.current) return null;
      while (node.parentNode !== ref.current) node = node.parentNode;
      return node;
    },
    insertPictures(urls, mark) {
      const holder = document.createElement('div');
      holder.innerHTML = urls.map(figureHtml).join('');
      // a line to keep typing on, only when nothing would follow the picture
      const atEnd = !mark || !ref.current.contains(mark) || !mark.nextSibling;
      if (atEnd) holder.insertAdjacentHTML('beforeend', '<div><br></div>');
      const nodes = [...holder.childNodes];
      if (mark && ref.current.contains(mark)) {
        mark.after(...nodes);
        if (!mark.textContent.trim() && !mark.querySelector?.('img')) mark.remove();
      } else ref.current.append(...nodes);
      range.current = null;
      emit();
    },
  }));

  const openLink = () => {
    if (box) { // the Link button also closes the box
      setBox(null);
      setNote('');
      return;
    }
    const existing = linkAt();
    if (existing) {
      const r = document.createRange();
      r.selectNode(existing);
      range.current = r;
    }
    setNote('');
    setProducts(false);
    setBox({
      text: existing?.textContent || (inside() ? window.getSelection().toString() : ''),
      url: existing?.getAttribute('href') || '',
      existing: !!existing,
    });
  };
  const applyLink = () => {
    const url = toAddress(box.url);
    if (!url) return setNote('Enter a web address, such as velvettails.com/shop');
    insertLink(box.text.trim() || box.url.trim(), url);
    setBox(null);
    setNote('');
  };
  const removeLink = () => {
    exec('unlink');
    setBox(null);
  };
  const shortcut = (label, path) => setBox((b) => ({ ...b, text: b.text || label, url: `${window.location.origin}${path}` }));

  const run = (name) => {
    if (name === 'Bold') exec('bold');
    else if (name === 'List') exec('insertUnorderedList');
    else if (name === 'Link') openLink();
    else if (name === 'Add picture') onAddPicture();
    
  };
  const tools = [
    { name: 'Bold', icon: Bold, on: active.bold, label: 'Bold' },
    { name: 'List', icon: List, on: active.list, label: 'List' },
    { name: 'Link', icon: Link2, on: active.link || !!box, label: 'Link' },
  ];
  const picture = { name: 'Add picture', icon: ImagePlus, label: 'Picture', disabled: !canAddPicture };

  return (
    <div>
      <p className="text-xs font-extrabold mb-1.5">Message</p>
      <div data-area="message" className="rounded-console border border-velvet-line bg-white">
        {/* on touch screens a picture being edited needs the room, so the bar stops sticking */}
        <div className={`top-console-topbar lg:top-0 z-10 flex flex-wrap gap-1.5 p-2 border-b border-velvet-line bg-white rounded-t-console ${picked >= 0 ? 'relative [@media(hover:hover)_and_(min-width:640px)]:sticky' : 'sticky'}`}>
          <select aria-label="Text style" value={active.style} onChange={(e) => exec('formatBlock', e.target.value)} className={selectCls}>
            <option value="div">Normal</option>
            <option value="h3">Heading</option>
            <option value="h4">Subheading</option>
          </select>
          {tools.map((t) => (
            <ToolButton key={t.name} {...t} onPress={() => run(t.name)} />
          ))}
          <ToolButton {...picture} onPress={() => run(picture.name)} />
        </div>
        {box && (
          <div data-own-undo className="p-3 space-y-2 border-b border-velvet-line bg-velvet-page">
            <input aria-label="Text to show" placeholder="Text to show" value={box.text} onChange={(e) => setBox({ ...box, text: e.target.value })} className={inputCls} />
            <input
              autoFocus
              aria-label="Link address"
              placeholder="velvettails.com/shop"
              value={box.url}
              onChange={(e) => setBox({ ...box, url: e.target.value })}
              onKeyDown={(e) => {
                if (e.key === 'Enter') { e.preventDefault(); applyLink(); }
                if (e.key === 'Escape') setBox(null);
              }}
              className={inputCls}
            />
            <div className="flex flex-wrap gap-1.5">
              {PAGES.map(([label, path]) => <Btn key={path} size="sm" variant="outline" onClick={() => shortcut(label, path)}>{label}</Btn>)}
              <Btn size="sm" variant="outline" aria-expanded={products} onClick={() => setProducts((v) => !v)}>A product…</Btn>
              <span className="flex-1" />
              <Btn size="sm" onClick={applyLink}>Apply</Btn>
              <Btn size="sm" variant="outline" onClick={box.existing ? removeLink : () => setBox(null)}>{box.existing ? 'Remove' : 'Cancel'}</Btn>
            </div>
            {products && (
              <ProductSearch onPick={(p) => {
                setBox((b) => ({ ...b, text: b.text || p.title, url: `${window.location.origin}/products/${p.slug || p.id}` }));
                setProducts(false);
              }} />
            )}
          </div>
        )}
        {note && <p role="alert" className="px-3 pt-2 text-xs font-bold text-red-700">{note}</p>}
        <div
          ref={ref}
          role="textbox"
          aria-multiline="true"
          aria-label="Message"
          contentEditable
          suppressContentEditableWarning
          onInput={emit}
          onClick={(e) => {
            const figure = e.target.closest('figure');
            onPickPicture(figure ? [...ref.current.querySelectorAll('figure')].indexOf(figure) : null);
          }}
          onPaste={(e) => {
            e.preventDefault(); // plain text only, so no foreign styling gets in
            document.execCommand('insertText', false, e.clipboardData.getData('text/plain'));
          }}
          className={cn(
            'min-h-[220px] p-3 text-sm leading-relaxed break-words rounded-b-console focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-velvet-purple/20',
            '[&_h3]:text-lg [&_h3]:font-extrabold [&_h4]:text-base [&_h4]:font-bold [&_ul]:list-disc [&_ul]:pl-5 [&_a]:underline [&_a]:text-velvet-purple',
            '[&_figure]:my-2 [&_figure]:cursor-pointer [&_figure]:max-w-[360px] [&_figure]:leading-[0] [&_figure_img]:block [&_figure:hover]:outline [&_figure:hover]:outline-2 [&_figure:hover]:outline-velvet-purple [&_figure_img]:w-full [&_figure_img]:rounded-lg [&_figure.is-picked]:outline [&_figure.is-picked]:outline-2 [&_figure.is-picked]:outline-velvet-purple'
          )}
        />
      </div>
      <p className="text-xs text-velvet-muted mt-1.5">
        {active.list ? 'Press Enter twice to finish the list.' : 'Select words to make them bold or a link. Click a picture to edit it.'}
      </p>
    </div>
  );
});

export default MessageEditor;
