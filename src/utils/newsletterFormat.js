// The message is stored as light text ("# heading", "- item", **bold**, [text](https://link)).
// These two functions move it in and out of the visual editor.
const clean = (v) => v.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const inline = (v) => clean(v)
  .replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2">$1</a>')
  .replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');

export const toEditorHtml = (text) => {
  if (!text) return '';
  let html = '';
  let list = false;
  for (const line of text.split(/\r?\n/)) {
    const item = line.match(/^- (.*)$/);
    if (!!item !== list) { html += item ? '<ul>' : '</ul>'; list = !!item; }
    if (item) html += `<li>${inline(item[1])}</li>`;
    else if (line.startsWith('# ')) html += `<h3>${inline(line.slice(2))}</h3>`;
    else html += `<div>${line ? inline(line) : '<br>'}</div>`;
  }
  return list ? `${html}</ul>` : html;
};

const BLOCKS = ['DIV', 'P', 'UL', 'OL', 'LI', 'H1', 'H2', 'H3', 'H4'];

export const fromEditor = (root) => {
  let out = '';
  const newLine = () => { if (out && !out.endsWith('\n')) out += '\n'; };
  const wrap = (node, before, after) => {
    const start = out.length;
    node.childNodes.forEach(walk);
    const body = out.slice(start);
    // markers must hug the words, and never span lines
    const [, lead, core, trail] = body.match(/^(\s*)([\s\S]*?)(\s*)$/);
    if (core && !core.includes('\n')) out = `${out.slice(0, start)}${lead}${before}${core}${after}${trail}`;
  };
  function walk(node) {
    if (node.nodeType === 3) { out += node.nodeValue.replace(/\u00a0/g, ' ').replace(/\n/g, ' '); return; }
    if (node.nodeType !== 1) return;
    const tag = node.tagName;
    if (tag === 'BR') {
      // browsers add a trailing <br> to keep a line open; it is not an extra line
      if (node.nextSibling || node.parentNode.childNodes.length === 1) out += '\n';
      return;
    }
    if (BLOCKS.includes(tag)) newLine();
    const href = tag === 'A' ? node.getAttribute('href') : '';
    if (href && /^https?:\/\//i.test(href)) wrap(node, '[', `](${href.replace(/ /g, '%20').replace(/\)/g, '%29')})`);
    else if ((tag === 'B' || tag === 'STRONG') && !node.closest('h1,h2,h3,h4')) wrap(node, '**', '**');
    else {
      if (tag === 'LI') out += '- ';
      else if (/^H[1-4]$/.test(tag)) out += '# ';
      node.childNodes.forEach(walk);
    }
    if (BLOCKS.includes(tag)) newLine();
  }
  root.childNodes.forEach(walk);
  return out.replace(/\n$/, '');
};
