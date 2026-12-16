// One-time: read the current static cards from closet.html / unseen.html into data/catalog.json,
// and wrap the grids in catalog markers. Run from the repo root: node scripts/migrate-catalog.mjs
import fs from 'node:fs';
import { START, END } from '../worker/catalog-render.js';

const ar = fs.readFileSync('js/i18n.js', 'utf8');
const AR = k => { const m = ar.match(new RegExp('"' + k.replace(/\./g, '\\.') + '":\\s*"([^"]*)"')); return m ? m[1] : ''; };
const un = s => s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>');
const A = (f, n) => { const m = f.match(new RegExp(n + '="([^"]*)"')); return m ? un(m[1]) : ''; };

let closet = fs.readFileSync('closet.html', 'utf8');
const sections = [];
for (const m of closet.matchAll(/<section class="cat-sec" id="([^"]+)".*?data-i18n="([^"]+)">([^<]+)<\/h2>.*?<\/section>/gs)) {
  const [blk, id, key, en] = m;
  const figs = [...blk.matchAll(/<figure.*?<\/figure>/gs)].map(x => x[0]);
  const code = A(figs[0], 'data-code-en').replace(/ \d+$/, '');
  sections.push({ id, key, en: un(en), ar: AR(key), code, items: figs.map(f => ({ full: A(f, 'data-full'), sm: A(f, 'src'), w: +A(f, 'width'), h: +A(f, 'height') })) });
}
let unseen = fs.readFileSync('unseen.html', 'utf8');
const uitems = [...unseen.matchAll(/<figure.*?<\/figure>/gs)].map(x => x[0]).map(f => {
  const nk = A(f, 'class="prod__name" data-i18n'), tk = A(f, 'class="prod__type" data-i18n');
  return {
    full: A(f, 'data-full'), sm: A(f, 'src'), w: +A(f, 'width'), h: +A(f, 'height'),
    nameEn: un(f.match(/prod__name[^>]*>([^<]*)</)[1]), nameAr: AR(nk),
    typeEn: un(f.match(/prod__type[^>]*>([^<]*)</)[1]), typeAr: AR(tk),
  };
});
const cat = { version: 1, updatedAt: new Date().toISOString(), closet: { sections }, unseen: { items: uitems } };
fs.writeFileSync('data/catalog.json', JSON.stringify(cat, null, 1) + '\n');

if (!closet.includes(START)) {
  const a = closet.indexOf('<nav class="cat-chips');
  const b = closet.lastIndexOf('</section>', closet.indexOf('<ul class="contact__list"')) + '</section>'.length;
  closet = closet.slice(0, a) + START + '\n' + closet.slice(a, b) + '\n' + END + closet.slice(b);
  fs.writeFileSync('closet.html', closet);
}
if (!unseen.includes(START)) {
  const a = unseen.indexOf('<div class="prod-grid prod-grid--unseen">');
  const b = unseen.indexOf('</figure></div>', a) + '</figure></div>'.length;
  unseen = unseen.slice(0, a) + START + '\n' + unseen.slice(a, b) + '\n' + END + unseen.slice(b);
  fs.writeFileSync('unseen.html', unseen);
}
console.log(sections.map(s => `${s.id}: ${s.items.length} (${s.en} / ${s.ar}, code ${s.code})`).join('\n'), '\nunseen:', uitems.length);
