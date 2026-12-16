// Renders the Closet and Unseen product grids from data/catalog.json.
// Used by the Worker when the admin panel saves, and by scripts/build-catalog.mjs.
// The generated HTML sits between <!-- catalog:start --> and <!-- catalog:end --> in closet.html / unseen.html.

const WA_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M17.5 14.4c-.3-.1-1.8-.9-2-1-.3-.1-.5-.1-.7.1-.2.3-.8 1-.9 1.2-.2.2-.3.2-.6.1-.3-.1-1.3-.5-2.4-1.5-.9-.8-1.5-1.8-1.7-2.1-.2-.3 0-.5.1-.6l.4-.5c.1-.2.2-.3.3-.5.1-.2 0-.4 0-.5l-.9-2.2c-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.5s1.1 2.9 1.2 3.1c.1.2 2.1 3.2 5.1 4.5.7.3 1.3.5 1.7.6.7.2 1.4.2 1.9.1.6-.1 1.8-.7 2-1.4.2-.7.2-1.3.2-1.4-.1-.2-.3-.3-.6-.4zM12 21.8c-1.8 0-3.5-.5-5-1.4l-.4-.2-3.7 1 1-3.6-.2-.4c-1-1.6-1.5-3.4-1.5-5.2C2.2 6.6 6.6 2.2 12 2.2c2.6 0 5.1 1 6.9 2.9 1.8 1.8 2.9 4.3 2.9 6.9 0 5.4-4.4 9.8-9.8 9.8z"/></svg>';
const ORDER = `<a class="prod__order" href="https://wa.me/962770288888" target="_blank" rel="noopener">${WA_ICON}<span data-i18n="cat.order">Order on WhatsApp</span></a>`;

export const START = '<!-- catalog:start -->';
export const END = '<!-- catalog:end -->';

export function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
// Attribute values: same as esc but keep ' readable (attributes are double-quoted)
function attr(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }
const pad = n => String(n).padStart(2, '0');

function media(it, label) {
  return `<button type="button" class="prod__media" aria-label="${esc(label)}"><img src="${attr(it.sm)}" alt="${esc(label)}" width="${it.w | 0}" height="${it.h | 0}" loading="lazy" decoding="async"></button>`;
}

export function renderCloset(cat) {
  const secs = cat.closet.sections.filter(s => s.items.length);
  const chips = secs.map(s => `<a href="#${attr(s.id)}" data-i18n="${attr(s.key)}" data-ar-text="${attr(s.ar)}">${esc(s.en)}</a>`).join('');
  const body = secs.map(s => {
    const figs = s.items.map((it, i) => {
      const n = pad(i + 1);
      return `<figure class="prod reveal" data-delay="${i % 4}" data-code-en="${attr(s.code + ' ' + n)}" data-code-ar="${attr('رقم ' + n)}" data-cat-en="${attr(s.en)}" data-cat-ar="${attr(s.ar)}" data-full="${attr(it.full)}">${media(it, s.en + ' ' + n)}${ORDER}</figure>`;
    }).join('');
    return `<section class="cat-sec" id="${attr(s.id)}" aria-labelledby="h-${attr(s.id)}"><div class="cat-sec__head reveal"><h2 class="display h2" id="h-${attr(s.id)}" data-i18n="${attr(s.key)}" data-ar-text="${attr(s.ar)}">${esc(s.en)}</h2><span class="cat-sec__count">${s.items.length}</span></div><div class="prod-grid">${figs}</div></section>`;
  }).join('\n');
  return `<nav class="cat-chips reveal" aria-label="Categories">${chips}</nav>\n${body}`;
}

export function renderUnseen(cat) {
  const figs = cat.unseen.items.map((it, i) => {
    const typeEnC = it.typeEn ? ' (' + it.typeEn.replace(/ · /g, ', ') + ')' : '';
    const typeArC = it.typeAr ? ' (' + it.typeAr.replace(/ · /g, '، ') + ')' : '';
    const label = it.nameEn + (it.typeEn ? ', ' + it.typeEn : '');
    const type = it.typeEn || it.typeAr ? `<p class="prod__type" data-i18n="un.i${i + 1}.t" data-ar-text="${attr(it.typeAr)}">${esc(it.typeEn)}</p>` : '';
    return `<figure class="prod reveal" data-delay="${i % 4}" data-code-en="${attr(it.nameEn + typeEnC)}" data-code-ar="${attr(it.nameAr + typeArC)}" data-cat-en="Hair extensions" data-cat-ar="وصلات شعر" data-full="${attr(it.full)}">${media(it, label)}<div class="prod__info"><h3 class="prod__name" data-i18n="un.i${i + 1}.n" data-ar-text="${attr(it.nameAr)}">${esc(it.nameEn)}</h3>${type}</div>${ORDER}</figure>`;
  }).join('');
  return `<div class="prod-grid prod-grid--unseen">${figs}</div>`;
}

export function inject(html, fragment) {
  const a = html.indexOf(START), b = html.indexOf(END);
  if (a < 0 || b < a) throw new Error('catalog markers missing');
  return html.slice(0, a + START.length) + '\n' + fragment + '\n' + html.slice(b);
}

// Every image path a catalogue uses (for clean-up of removed photos).
export function imagePaths(cat) {
  const out = new Set();
  for (const s of cat.closet.sections) for (const it of s.items) { out.add(it.full); out.add(it.sm); }
  for (const it of cat.unseen.items) { out.add(it.full); out.add(it.sm); }
  return out;
}

const IMG = /^assets\/img\/(closet|unseen)\/[a-z0-9][a-z0-9-]{0,60}\.(jpg|jpeg|webp|png)$/;
const ID = /^[a-z0-9][a-z0-9-]{0,40}$/;
const txt = (v, max) => typeof v === 'string' && v.length <= max && !/[<>]/.test(v);

// Throws with a short reason if the catalogue is malformed.
export function validate(cat) {
  const fail = m => { throw new Error('invalid catalog: ' + m); };
  if (!cat || typeof cat !== 'object') fail('root');
  const secs = cat.closet && cat.closet.sections;
  if (!Array.isArray(secs) || secs.length > 30) fail('sections');
  const ids = new Set();
  const item = (it, where, unseen) => {
    if (!it || !IMG.test(it.full) || !IMG.test(it.sm)) fail('image path in ' + where);
    const folder = unseen ? 'unseen' : 'closet';
    if (!it.full.startsWith('assets/img/' + folder + '/') || !it.sm.startsWith('assets/img/' + folder + '/')) fail('folder in ' + where);
    if (!(it.w > 0 && it.w <= 4000 && it.h > 0 && it.h <= 4000)) fail('size in ' + where);
  };
  for (const s of secs) {
    if (!s || !ID.test(s.id) || ids.has(s.id)) fail('section id');
    ids.add(s.id);
    if (!txt(s.en, 60) || !txt(s.ar, 60) || !s.en.trim() || !s.ar.trim()) fail('section name');
    if (!txt(s.code, 40) || !s.code.trim()) fail('section code');
    if (!txt(s.key, 60) || !/^[\w.-]+$/.test(s.key)) fail('section key');
    if (!Array.isArray(s.items) || s.items.length > 400) fail('items');
    s.items.forEach(it => item(it, s.id, false));
  }
  const un = cat.unseen && cat.unseen.items;
  if (!Array.isArray(un) || un.length > 200) fail('unseen');
  for (const it of un) {
    item(it, 'unseen', true);
    if (!txt(it.nameEn, 80) || !txt(it.nameAr, 80) || !txt(it.typeEn || '', 80) || !txt(it.typeAr || '', 80)) fail('unseen text');
    if (!it.nameEn.trim() || !it.nameAr.trim()) fail('unseen name');
  }
  return true;
}
