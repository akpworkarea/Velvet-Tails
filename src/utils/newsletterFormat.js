// The message is stored as light text ("# heading", "- item", **bold**, [text](https://link)).
// These two functions move it in and out of the visual editor.
const clean = (v) => v.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const inline = (v) => clean(v)
  .replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2">$1</a>')
  .replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');

const PICTURE = /^!\[\]\((https?:\/\/[^\s)]+)\)$/;
export const figureHtml = (url) => {
  const o = pictureOptions(url);
  const side = { left: 'margin-left:0;margin-right:auto', right: 'margin-left:auto;margin-right:0' }[o.at] || 'margin-left:auto;margin-right:auto';
  const half = o.w === 'half' ? ` style="width:50%;${side}"` : '';
  return `<figure data-img="${clean(url)}" contenteditable="false"${half}><img src="${clean(cropUrl(url, o.keep ? '2:1' : ''))}" alt="Picture in the text"></figure>`;
};

/** Same rule as the server: Cloudinary crops; "#keep=top|center|bottom" says what survives. */
export const cropUrl = (value, ratio, width = 1200) => {
  const [url, fragment = ''] = String(value).split('#');
  const keep = fragment.match(/(?:^|&)keep=(top|center|bottom)(?:&|$)/)?.[1] || 'center';
  if (!ratio || !/^https?:\/\/res\.cloudinary\.com\/[^?]+\/upload\//i.test(url)) return url;
  const gravity = { top: 'north', center: 'center', bottom: 'south' }[keep];
  return url.replace('/upload/', `/upload/c_fill,ar_${ratio},g_${gravity},w_${width}/`);
};

export const inlinePictures = (text) =>
  String(text || '').split('\n').map((line, at) => ({ at, url: line.match(PICTURE)?.[1] })).filter((p) => p.url);

/** Adds "https://" when missing. Returns '' when it is not an address. */
export const toAddress = (value) => {
  const v = String(value || '').trim();
  if (!v || /\s/.test(v)) return '';
  const full = /^https?:\/\//i.test(v) ? v : `https://${v}`;
  try {
    const { hostname } = new URL(full);
    return hostname === 'localhost' || hostname.includes('.') ? full.replace(/\)/g, '%29') : '';
  } catch {
    return '';
  }
};

export const toEditorHtml = (text) => {
  if (!text) return '';
  let html = '';
  let list = false;
  for (const line of text.split(/\r?\n/)) {
    const item = line.match(/^- (.*)$/);
    const picture = line.match(PICTURE);
    if (!!item !== list) { html += item ? '<ul>' : '</ul>'; list = !!item; }
    if (item) html += `<li>${inline(item[1])}</li>`;
    else if (picture) html += figureHtml(picture[1]);
    else if (line.startsWith('## ')) html += `<h4>${inline(line.slice(3))}</h4>`;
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
    if (tag === 'FIGURE' && node.dataset.img) { newLine(); out += `![](${node.dataset.img})\n`; return; }
    if (BLOCKS.includes(tag)) newLine();
    const href = tag === 'A' ? node.getAttribute('href') : '';
    if (href && /^https?:\/\//i.test(href)) wrap(node, '[', `](${href.replace(/ /g, '%20').replace(/\)/g, '%29')})`);
    else if ((tag === 'B' || tag === 'STRONG') && !node.closest('h1,h2,h3,h4')) wrap(node, '**', '**');
    else {
      if (tag === 'LI') out += '- ';
      else if (/^H[1-4]$/.test(tag)) out += tag === 'H4' ? '## ' : '# ';
      node.childNodes.forEach(walk);
    }
    if (BLOCKS.includes(tag)) newLine();
  }
  root.childNodes.forEach(walk);
  return out.replace(/\n$/, '');
};

export const MAX_IMAGES = 10;
/** Settings kept after "#" in a picture's address: keep, w (half), at (left | right). */
export const pictureOptions = (url) => Object.fromEntries(new URLSearchParams(String(url).split('#')[1] || ''));
export const withOptions = (url, patch) => {
  const merged = Object.entries({ ...pictureOptions(url), ...patch }).filter(([, v]) => v);
  const query = new URLSearchParams(merged).toString();
  return `${url.split('#')[0]}${query ? `#${query}` : ''}`;
};
export const keepOf = (url) => pictureOptions(url).keep || 'center';

/** What changed between two versions of a newsletter, for the Undo / Redo message. */
export const describeChange = (from, to) => {
  const list = (f) => [f.bannerUrl, ...f.images, ...inlinePictures(f.message).map((p) => p.url)].filter(Boolean).map((u) => u.split('#')[0]);
  const a = list(from);
  const b = list(to);
  const where = (f, url) => (f.bannerUrl.split('#')[0] === url ? 'banner' : f.images.some((u) => u.split('#')[0] === url) ? 'group' : 'message');
  if (a.length !== b.length) {
    const added = b.length > a.length;
    const url = (added ? b : a).find((u, i, all) => all.filter((v) => v === u).length > (added ? a : b).filter((v) => v === u).length);
    return { label: added ? 'picture added' : 'picture removed', area: where(added ? to : from, url), url };
  }
  const changed = (k) => JSON.stringify(from[k]) !== JSON.stringify(to[k]);
  if (changed('bannerShape')) return { label: 'banner shape', area: 'banner' };
  if (changed('imageLayout')) return { label: 'picture layout', area: 'group' };
  if (changed('bannerUrl')) return { label: 'banner change', area: 'banner' };
  if (changed('images')) return { label: 'group pictures changed', area: 'group' };
  if (changed('subject')) return { label: 'subject text', area: 'subject' };
  if (changed('message')) {
    const x = from.message.split('\n');
    const y = to.message.split('\n');
    let line = 0;
    while (line < x.length && line < y.length && x[line] === y[line]) line += 1;
    return { label: inlinePictures(from.message).join() !== inlinePictures(to.message).join() || a.join() !== b.join() ? 'picture in the text' : 'message', area: 'message', line };
  }
  return { label: 'button', area: 'button' };
};
