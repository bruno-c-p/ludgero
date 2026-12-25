// Os mostradores do painel dos carros, com os números, as cores e as letras que pipeline/gerador/js/cabine.js desenha, numa imagem por carro para a versão em Blood:
//   node pipeline/blood/relogios.mjs        grava game/blood/relogios/*.webp e blood/jogo/relogios.blood
import { acha, GERADOR } from '../gerador/acha.mjs';
import fs from 'node:fs'; import http from 'node:http'; import path from 'node:path'; import { createRequire } from 'node:module';
const RAIZ = path.resolve(new URL('../../game', import.meta.url).pathname), MIME = { html: 'text/html', js: 'text/javascript', json: 'application/json' };
const S = http.createServer((q, r) => {
  const u = decodeURIComponent(q.url.split('?')[0]), f = acha(u); if (u === '/nada.html') { r.writeHead(200, { 'content-type': 'text/html' }); return r.end(fs.readFileSync(path.join(GERADOR, 'index.html'), 'utf8').match(/<script type="importmap">[\s\S]*?<\/script>/)?.[0] || ''); }
  if (!f) { r.writeHead(404); return r.end(); }
  let b = fs.readFileSync(f); if (u === '/js/cabine.js') { const a = 'const vira = (o, c, n, d = 0)'; b = b.toString(); if (!b.includes(a)) throw Error('cabine.js mudou'); b = b.replace(a, () => 'window.PAINEL = { face, bordo, ESTILO, LUZ };\n' + a); } r.writeHead(200, { 'content-type': MIME[f.split('.').pop()] || 'application/octet-stream' }); r.end(b);
}).listen(0, '127.0.0.1');
await new Promise(r => S.on('listening', r)); const pw = createRequire('/usr/lib/node_modules/')('playwright'), nav = await pw.chromium.launch(), pg = await nav.newPage();
pg.on('console', m => console.log(m.text().slice(0, 200))); pg.on('pageerror', e => console.log('ERRO', String(e.stack || e).slice(0, 600))); await pg.goto(`http://127.0.0.1:${S.address().port}/nada.html`);
const nomes = [...fs.readFileSync(new URL('../../blood/jogo/frota.blood', import.meta.url), 'utf8').match(/NOMES: \[str; \d+\] = \[(.*?)\]/)[1].matchAll(/"([^"]+)"/g)].map(m => m[1]);
// na ordem do main.js: os módulos do jogo dependem uns dos outros em círculo
const ordem = [...fs.readFileSync(path.join(GERADOR, 'js/main.js'), 'utf8').matchAll(/^import .*$/gm)].flatMap(l => [...l[0].matchAll(/'\.(\/[\w/]+\.js)'/g)].map(m => '/js' + m[1]));
const R = await pg.evaluate(async ({ nomes, ordem }) => {
  for (const f of ordem) await import(f); const F = await import('/js/frota/index.js'), { THREE } = await import('/js/core.js'), P = window.PAINEL, lista = [], reta = c => new THREE.Color(c).toArray();
  for (const k of nomes) {
    await F.pedePerto(k, 1, 1).catch(() => { }); const de = [], cel = []; // bicicleta comum não tem detalhe
    for (const m of F.vivo(k)?.mostradores || []) {
      if (m.t === 'lcd') { de.push({ k: 4 }); continue; } if (m.t === 'luz') { const q = ['pisca', 'farol', 'oleo', 'bateria', 'freio'].indexOf(m.q); de.push({ k: 3, q: Math.max(0, q), luz: reta((P.LUZ[m.q] || P.LUZ.oleo)[0]) }); continue; }
      const im = (m.t === 'bordo' ? P.bordo(m.cor) : P.face(m)).image; let i = cel.indexOf(im); if (i < 0) i = cel.push(im) - 1; const e = P.ESTILO[m.estilo] || P.ESTILO.gol; de.push(m.t === 'bordo' ? { k: 2, i, luz: [1, 1, 1] } : { k: 1, i, luz: reta(e.luz), pont: reta(e.pont) });
    }
    // os grandes primeiro, em quadros de 256
    const ord = cel.map((c, i) => i).sort((a, b) => cel[b].width - cel[a].width), L = cel.length ? Math.max(512, cel.filter(c => c.width > 300).length * 512) > 512 ? 1024 : 512 : 0, em = [], ocupa = new Set(); let alto = 0, img = null, H = 0;
    for (const i of ord) { const n = cel[i].width / 256; fora: for (let y = 0; ; y++) for (let x = 0; x + n <= L / 256; x++) { let ok = 1; for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) if (ocupa.has(`${x + a},${y + b}`)) ok = 0; if (!ok) continue; for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) ocupa.add(`${x + a},${y + b}`); em[i] = [x * 256, y * 256, cel[i].width, cel[i].height]; alto = Math.max(alto, y + n); break fora; } }
    if (cel.length) { H = 2 ** Math.ceil(Math.log2(alto * 256)); const c = document.createElement('canvas'); c.width = L; c.height = H; const g = c.getContext('2d'); cel.forEach((im, i) => g.drawImage(im, em[i][0], em[i][1])); img = c.toDataURL('image/webp', .9); }
    lista.push({ k, de, em, L, H, img });
  }
  return lista;
}, { nomes, ordem });
await nav.close(); S.close();
const D = path.join(RAIZ, 'blood/relogios'); fs.mkdirSync(D, { recursive: true }); let peso = 0; for (const c of R) if (c.img) { const b = Buffer.from(c.img.split(',')[1], 'base64'); peso += b.length; fs.writeFileSync(path.join(D, c.k + '.webp'), b); }
const f = v => (+v.toFixed(5)).toString().replace(/^(-?\d+)$/, '$1.0'), tudo = [], ini = []; for (const { de, em, L, H } of R) { ini.push(tudo.length); for (const m of de) { const e = m.i === undefined ? [0, 0, 0, 0] : [em[m.i][0] / L, em[m.i][1] / H, em[m.i][2] / L, em[m.i][3] / H]; tudo.push(`    [${[m.k, ...e, ...(m.luz || [0, 0, 0]), ...(m.pont || [m.q || 0, 0, 0])].map(f).join(', ')}],`); } } ini.push(tudo.length);
fs.writeFileSync(new URL('../../blood/jogo/relogios.blood', import.meta.url), `/// Os mostradores dos painéis, na ordem do arquivo de cada veículo. Este arquivo é gravado por pipeline/blood/relogios.mjs a partir de pipeline/gerador/js/cabine.js: não edite aqui.
namespace jogo

/// Onde começam os de cada veículo em \`MOSTRADORES\`.
pub const MOSTRADOR_DE: [u32; ${ini.length}] = [${ini.join(', ')}]
/// Jeito (1 ponteiro, 2 computador de bordo, 3 luz de aviso, 4 visor digital); lugar e tamanho na imagem; cor da luz; cor do ponteiro ou qual aviso é.
pub const MOSTRADORES: [[f32; 11]; ${tudo.length}] = [
${tudo.join('\n')}
]
`);
console.log(R.filter(c => c.img).length, 'painéis', (peso / 1024 | 0) + ' KB', tudo.length, 'mostradores');
