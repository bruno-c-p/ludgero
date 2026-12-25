// As montanhas em volta do mapa, do jeito que pipeline/gerador/js/world.js as monta, para a versão em Blood:
//   node pipeline/blood/serra.mjs        grava game/blood/serra.bin
// Vai só a altura (16 bits, 1/16 m) e o tom do mato (8 bits) de cada ponto: os anéis blood/jogo/serra.blood refaz pela mesma conta.
import { acha } from '../gerador/acha.mjs';
import fs from 'node:fs'; import http from 'node:http'; import path from 'node:path'; import { createRequire } from 'node:module';
const RAIZ = path.resolve(new URL('../../game', import.meta.url).pathname);
const MIME = { html: 'text/html', js: 'text/javascript', json: 'application/json', webp: 'image/webp', css: 'text/css', wasm: 'application/wasm' };
const DE = 'const g = G.build(); g.deleteAttribute(\'normal\');', PARA = 'window.SERRA = [rings.length, per, Array.from(G.p.d ? G.p.d.slice(0, G.p.length) : G.p), Array.from(G.c.d ? G.c.d.slice(0, G.c.length) : G.c, x => G.c.d ? x / 255 : x)]; ' + DE;
const S = http.createServer((q, r) => {
  let u = decodeURIComponent(q.url.split('?')[0]); if (u.endsWith('/')) u += 'index.html'; const f = acha(u); if (!f) { r.writeHead(404); return r.end(); }
  let b = fs.readFileSync(f); if (u === '/js/world.js') { const t = b.toString(); if (!t.includes(DE)) throw Error('não achei a serra em world.js'); b = t.replace(DE, () => PARA); }
  r.writeHead(200, { 'content-type': MIME[f.split('.').pop()] || 'application/octet-stream' }); r.end(b);
}).listen(0, '127.0.0.1');
await new Promise(r => S.on('listening', r));
const nav = await createRequire('/usr/lib/node_modules/')('playwright').chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), pg = await nav.newPage({ viewport: { width: 320, height: 180 } });
await pg.goto(`http://127.0.0.1:${S.address().port}/?test`); await pg.waitForFunction('window.SERRA', null, { timeout: 200000 });
const [aneis, per, p, c] = JSON.parse(await pg.evaluate(() => JSON.stringify(window.SERRA))); await nav.close(); S.close();
const n = aneis * (per + 1); if (p.length !== n * 3) throw Error(`${p.length / 3} pontos, esperava ${n}`);
const b = Buffer.alloc(8 + n * 3); b.writeUInt32LE(aneis, 0); b.writeUInt32LE(per, 4);
for (let i = 0; i < n; i++) { const r = Math.floor(i / (per + 1)); b.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(p[i * 3 + 1] * 16))), 8 + i * 3); b[10 + i * 3] = Math.max(0, Math.min(255, Math.round(c[i * 3 + 1] / (r < 9 ? .1 : .062) * 128))); }
fs.writeFileSync(path.join(RAIZ, 'blood/serra.bin'), b); console.log(aneis, 'anéis de', per, '·', b.length, 'bytes · ponto 0', p.slice(0, 3), 'último', p.slice(-3), 'cor', c.slice(0, 3), c.slice(-3));
