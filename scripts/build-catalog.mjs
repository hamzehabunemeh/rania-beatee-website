// Re-generate the Closet / Unseen grids from data/catalog.json (same code the admin panel uses).
// Run from the repo root: node scripts/build-catalog.mjs
import fs from 'node:fs';
import { renderCloset, renderUnseen, inject, validate } from '../worker/catalog-render.js';
const cat = JSON.parse(fs.readFileSync('data/catalog.json', 'utf8'));
validate(cat);
fs.writeFileSync('closet.html', inject(fs.readFileSync('closet.html', 'utf8'), renderCloset(cat)));
fs.writeFileSync('unseen.html', inject(fs.readFileSync('unseen.html', 'utf8'), renderUnseen(cat)));
console.log('ok');
