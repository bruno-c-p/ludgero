import { acha, GERADOR } from '../gerador/acha.mjs';
import fs from 'node:fs'; import http from 'node:http'; import path from 'node:path'; import { createRequire } from 'node:module';
const ROOT = path.resolve(new URL('../../game', import.meta.url).pathname), MIME = { html: 'text/html', js: 'text/javascript', json: 'application/json' };
const S = http.createServer((q, r) => {
  const u = decodeURIComponent(q.url.split('?')[0]), f = acha(u); if (u === '/nada.html') { r.writeHead(200, { 'content-type': 'text/html' }); return r.end(fs.readFileSync(path.join(GERADOR, 'index.html'), 'utf8').match(/<script type="importmap">[\s\S]*?<\/script>/)?.[0] || ''); }
  if (!f) { r.writeHead(404); return r.end(); }
  let b = fs.readFileSync(f); if (u === '/js/cabine.js') { const a = 'const vira = (o, c, n, d = 0)'; b = b.toString(); if (!b.includes(a)) throw Error('cabine.js changed'); b = b.replace(a, () => 'window.PAINEL = { face, bordo, ESTILO, LUZ };\n' + a); } r.writeHead(200, { 'content-type': MIME[f.split('.').pop()] || 'application/octet-stream' }); r.end(b);
}).listen(0, '127.0.0.1');
await new Promise(r => S.on('listening', r)); const playwright = createRequire('/usr/lib/node_modules/')('playwright'), browser = await playwright.chromium.launch(), page = await browser.newPage();
page.on('console', m => console.log(m.text().slice(0, 200))); page.on('pageerror', e => console.log('ERROR', String(e.stack || e).slice(0, 600))); await page.goto(`http://127.0.0.1:${S.address().port}/nada.html`);
const names = [...fs.readFileSync(new URL('../../blood/jogo/frota.blood', import.meta.url), 'utf8').match(/NOMES: \[str; \d+\] = \[(.*?)\]/)[1].matchAll(/"([^"]+)"/g)].map(m => m[1]);
const order = [...fs.readFileSync(path.join(GERADOR, 'js/main.js'), 'utf8').matchAll(/^import .*$/gm)].flatMap(l => [...l[0].matchAll(/'\.(\/[\w/]+\.js)'/g)].map(m => '/js' + m[1]));
const R = await page.evaluate(async ({ names, order }) => {
  for (const f of order) await import(f); const F = await import('/js/frota/index.js'), { THREE } = await import('/js/core.js'), P = window.PAINEL, list = [], toLinear = c => new THREE.Color(c).toArray();
  for (const k of names) {
    await F.pedePerto(k, 1, 1).catch(() => { }); const dials = [], cells = [];
    for (const m of F.vivo(k)?.mostradores || []) {
      if (m.t === 'lcd') { dials.push({ k: 4 }); continue; } if (m.t === 'luz') { const q = ['pisca', 'farol', 'oleo', 'bateria', 'freio'].indexOf(m.q); dials.push({ k: 3, q: Math.max(0, q), luz: toLinear((P.LUZ[m.q] || P.LUZ.oleo)[0]) }); continue; }
      const im = (m.t === 'bordo' ? P.bordo(m.cor) : P.face(m)).image; let i = cells.indexOf(im); if (i < 0) i = cells.push(im) - 1; const e = P.ESTILO[m.estilo] || P.ESTILO.gol; dials.push(m.t === 'bordo' ? { k: 2, i, luz: [1, 1, 1] } : { k: 1, i, luz: toLinear(e.luz), pont: toLinear(e.pont) });
    }
    const ord = cells.map((c, i) => i).sort((a, b) => cells[b].width - cells[a].width), L = cells.length ? Math.max(512, cells.filter(c => c.width > 300).length * 512) > 512 ? 1024 : 512 : 0, spots = [], taken = new Set(); let height = 0, img = null, H = 0;
    for (const i of ord) { const n = cells[i].width / 256; search: for (let y = 0; ; y++) for (let x = 0; x + n <= L / 256; x++) { let ok = 1; for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) if (taken.has(`${x + a},${y + b}`)) ok = 0; if (!ok) continue; for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) taken.add(`${x + a},${y + b}`); spots[i] = [x * 256, y * 256, cells[i].width, cells[i].height]; height = Math.max(height, y + n); break search; } }
    if (cells.length) { H = 2 ** Math.ceil(Math.log2(height * 256)); const c = document.createElement('canvas'); c.width = L; c.height = H; const g = c.getContext('2d'); cells.forEach((im, i) => g.drawImage(im, spots[i][0], spots[i][1])); img = c.toDataURL('image/webp', .9); }
    list.push({ k, dials, spots, L, H, img });
  }
  return list;
}, { names, order });
await browser.close(); S.close();
const D = path.join(ROOT, 'blood/relogios'); fs.mkdirSync(D, { recursive: true }); let weight = 0; for (const c of R) if (c.img) { const b = Buffer.from(c.img.split(',')[1], 'base64'); weight += b.length; fs.writeFileSync(path.join(D, c.k + '.webp'), b); }
const f = v => (+v.toFixed(5)).toString().replace(/^(-?\d+)$/, '$1.0'), rows = [], start = []; for (const { dials, spots, L, H } of R) { start.push(rows.length); for (const m of dials) { const e = m.i === undefined ? [0, 0, 0, 0] : [spots[m.i][0] / L, spots[m.i][1] / H, spots[m.i][2] / L, spots[m.i][3] / H]; rows.push(`    [${[m.k, ...e, ...(m.luz || [0, 0, 0]), ...(m.pont || [m.q || 0, 0, 0])].map(f).join(', ')}],`); } } start.push(rows.length);
fs.writeFileSync(new URL('../../blood/jogo/relogios.blood', import.meta.url), `namespace jogo

pub const MOSTRADOR_DE: [u32; ${start.length}] = [${start.join(', ')}]
pub const MOSTRADORES: [[f32; 11]; ${rows.length}] = [
${rows.join('\n')}
]
`);
console.log(R.filter(c => c.img).length, 'panels', (weight / 1024 | 0) + ' KB', rows.length, 'dials');
