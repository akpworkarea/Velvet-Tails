// Small visual editor: bold, heading, list, link. Emits the light text format, never HTML.
import React, { useEffect, useRef, useState } from 'react';
import { Bold, Heading, List, Link2, Undo2, Redo2 } from 'lucide-react';
import { Btn } from '../ui/kit';
import { toEditorHtml, fromEditor } from '@/utils/newsletterFormat';

const TOOLS = [
  ['Bold', <Bold key="i" className="w-4 h-4" aria-hidden="true" />, 'Make words bold'],
  ['Heading', <Heading key="i" className="w-4 h-4" aria-hidden="true" />, 'Turn this line into a title'],
  ['List', <List key="i" className="w-4 h-4" aria-hidden="true" />, 'Make bullet points. Press Enter twice to finish'],
  ['Link', <Link2 key="i" className="w-4 h-4" aria-hidden="true" />, 'Make selected words clickable'],
  ['Undo', <Undo2 key="i" className="w-4 h-4" aria-hidden="true" />, 'Undo'],
  ['Redo', <Redo2 key="i" className="w-4 h-4" aria-hidden="true" />, 'Redo'],
];
const OFF = { Bold: false, Heading: false, List: false, Link: false };

export default function MessageEditor({ value, onChange }) {
  const ref = useRef(null);
  const last = useRef(null);
  const range = useRef(null);
  const [active, setActive] = useState(OFF);
  const [linkBox, setLinkBox] = useState(null); // { url, existing }
  const [note, setNote] = useState('');

  useEffect(() => {
    if (value === last.current) return; // our own typing: leave the cursor alone
    ref.current.innerHTML = toEditorHtml(value);
    last.current = value;
  }, [value]);

  // which buttons are "on" where the cursor is
  const linkAt = () => {
    const node = window.getSelection().anchorNode;
    const a = (node?.nodeType === 3 ? node.parentElement : node)?.closest?.('a');
    return a && ref.current.contains(a) ? a : null;
  };
  const refresh = () => {
    const node = window.getSelection().anchorNode;
    if (!node || !ref.current?.contains(node)) return;
    const heading = /h[1-4]/i.test(document.queryCommandValue('formatBlock'));
    setActive({
      Bold: !heading && document.queryCommandState('bold'),
      Heading: heading,
      List: document.queryCommandState('insertUnorderedList'),
      Link: !!linkAt(),
    });
  };
  useEffect(() => {
    document.addEventListener('selectionchange', refresh);
    return () => document.removeEventListener('selectionchange', refresh);
  });

  const emit = () => {
    last.current = fromEditor(ref.current);
    onChange(last.current);
  };
  const exec = (command, arg) => {
    ref.current.focus();
    document.execCommand('defaultParagraphSeparator', false, 'div');
    document.execCommand(command, false, arg);
    emit();
    refresh();
  };
  const select = (r) => {
    ref.current.focus();
    window.getSelection().removeAllRanges();
    window.getSelection().addRange(r);
  };
  const openLink = () => {
    const selection = window.getSelection();
    const existing = linkAt();
    const inside = selection.rangeCount && ref.current.contains(selection.anchorNode);
    if (existing) {
      const r = document.createRange();
      r.selectNodeContents(existing);
      range.current = r;
    } else if (inside && !selection.isCollapsed) {
      range.current = selection.getRangeAt(0).cloneRange();
    } else {
      return setNote('Select the words first, then click Link.');
    }
    setNote('');
    setLinkBox({ url: existing?.getAttribute('href') || 'https://', existing: !!existing });
  };
  const applyLink = () => {
    const url = linkBox.url.trim();
    if (!/^https?:\/\/\S+\.\S+/i.test(url)) return setNote('The link must start with http:// or https://');
    select(range.current);
    exec('createLink', url);
    setNote('');
    setLinkBox(null);
  };
  const removeLink = () => {
    select(range.current);
    exec('unlink');
    setLinkBox(null);
  };
  const run = (name) => {
    if (name === 'Bold') exec('bold');
    else if (name === 'Heading') exec('formatBlock', active.Heading ? 'div' : 'h3');
    else if (name === 'List') exec('insertUnorderedList');
    else if (name === 'Link') openLink();
    else exec(name.toLowerCase());
  };
  const hint = note
    || (active.List ? 'List is on. Press Enter twice to finish it.'
      : active.Heading ? 'This line is a heading. Click Heading again for normal text.'
        : active.Bold ? 'Bold is on.'
          : 'Select words, then click Bold or Link.');

  return (
    <div>
      <p className="text-xs font-extrabold mb-1.5">Message</p>
      <div className="flex flex-wrap gap-1.5 mb-1.5">
        {TOOLS.map(([name, icon, title]) => (
          <Btn
            key={name}
            variant={active[name] ? 'primary' : 'outline'}
            size="sm"
            title={title}
            aria-label={name}
            aria-pressed={name in OFF ? active[name] : undefined}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => run(name)}
          >
            {icon}
            {name in OFF && <span>{name}</span>}
          </Btn>
        ))}
      </div>
      <p role="status" className="text-xs text-velvet-muted mb-1.5">{hint}</p>
      {linkBox && (
        <div className="flex flex-wrap gap-1.5 p-2 mb-1.5 rounded-console border border-velvet-line bg-white">
          <input
            autoFocus
            aria-label="Link address"
            value={linkBox.url}
            onChange={(e) => setLinkBox({ ...linkBox, url: e.target.value })}
            onKeyDown={(e) => {
              if (e.key === 'Enter') { e.preventDefault(); applyLink(); }
              if (e.key === 'Escape') setLinkBox(null);
            }}
            className="flex-1 min-w-[180px] min-h-[40px] px-3 rounded-console border border-velvet-line text-sm"
          />
          <Btn size="sm" onClick={applyLink}>Apply</Btn>
          <Btn size="sm" variant="outline" onClick={linkBox.existing ? removeLink : () => setLinkBox(null)}>
            {linkBox.existing ? 'Remove' : 'Cancel'}
          </Btn>
        </div>
      )}
      <div
        ref={ref}
        role="textbox"
        aria-multiline="true"
        aria-label="Message"
        contentEditable
        suppressContentEditableWarning
        onInput={emit}
        onPaste={(e) => {
          e.preventDefault(); // plain text only, so no foreign styling gets in
          document.execCommand('insertText', false, e.clipboardData.getData('text/plain'));
        }}
        className="min-h-[220px] max-h-[480px] overflow-y-auto rounded-console border border-velvet-line bg-white p-3 text-sm leading-relaxed break-words focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-velvet-purple/20 [&_h3]:text-base [&_h3]:font-extrabold [&_ul]:list-disc [&_ul]:pl-5 [&_a]:underline [&_a]:text-velvet-purple"
      />
    </div>
  );
}
