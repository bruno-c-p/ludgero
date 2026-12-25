// O interior da Igreja Matriz, que pipeline/gerador/js/matriz.js monta em código, numa malha pronta para a versão em Blood:
//   node pipeline/blood/nave.mjs        grava game/blood/nave.bin e a tabela de pisos e paredes blood/jogo/nave.blood
import { acha } from '../gerador/acha.mjs';
import fs from 'node:fs'; import http from 'node:http'; import path from 'node:path'; import { createRequire } from 'node:module'; import { aperta } from '../aperta.mjs';
const RAIZ = path.resolve(new URL('../../game', import.meta.url).pathname), MIME = { html: 'text/html', js: 'text/javascript', json: 'application/json', css: 'text/css', webp: 'image/webp', png: 'image/png', jpg: 'image/jpeg', wasm: 'application/wasm' };
const G = [['const S = (a, b, c, d, e, f, o) => sol(', 'const S = (a, b, c, d, e, f, o) => (o || (window.PAREDES ||= []).push([a, b, c, d, e, f]), 0) || sol('], ['const me = new THREE.Mesh(Gi.build(), mi)', 'window.NAVE = { p: [...Gi.p], n: [...Gi.n], c: [...Gi.c], u: [...Gi.u], a: [...Gi.a], i: [...Gi.i] }; const me = new THREE.Mesh(Gi.build(), mi)']];
const S = http.createServer((q, r) => { let u = decodeURIComponent(q.url.split('?')[0]); if (u.endsWith('/')) u += 'index.html'; const f = acha(u); if (!f) { r.writeHead(404); return r.end(); }
  let b = fs.readFileSync(f); if (u === '/js/matriz.js') { let t = b.toString(); for (const [a, c] of G) { if (!t.includes(a)) throw Error('não achei ' + a); t = t.replace(a, () => c); } b = t; } r.writeHead(200, { 'content-type': MIME[f.split('.').pop()] || 'application/octet-stream' }); r.end(b); }).listen(0, '127.0.0.1');
await new Promise(r => S.on('listening', r)); const pw = createRequire('/usr/lib/node_modules/')('playwright'), nav = await pw.chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), pg = await nav.newPage({ viewport: { width: 320, height: 180 } });
pg.on('pageerror', e => console.log('ERRO', String(e.stack || e).slice(0, 600))); await pg.goto(`http://127.0.0.1:${S.address().port}/?test`); await pg.waitForFunction('window.READY', null, { timeout: 200000 });
const { g, w } = JSON.parse(await pg.evaluate(() => JSON.stringify({ g: window.NAVE, w: window.PAREDES }))); await nav.close(); S.close();
// Ponto de 28 bytes: lugar no mundo, normal e tipo, cor (raiz), textura em 1/512 m, e os dois números que o tipo usa em 1/256
const s8 = x => Math.max(-127, Math.min(127, Math.round(x * 127))) & 255, s16 = x => Math.max(-32767, Math.min(32767, Math.round(x))), c8 = x => Math.round(Math.sqrt(Math.max(0, Math.min(1, x))) * 255), nv = g.p.length / 3, b = Buffer.alloc(nv * 28);
for (let i = 0; i < nv; i++) { const o = i * 28; for (let k = 0; k < 3; k++) { b.writeFloatLE(g.p[i * 3 + k], o + k * 4); b[o + 12 + k] = s8(g.n[i * 3 + k]); b[o + 16 + k] = c8(g.c[i * 3 + k]); } b[o + 15] = g.a[i * 4]; b[o + 19] = 255; b.writeInt16LE(s16(g.u[i * 2] * 512), o + 20); b.writeInt16LE(s16(g.u[i * 2 + 1] * 512), o + 22); b.writeInt16LE(s16(g.a[i * 4 + 1] * 256), o + 24); b.writeInt16LE(s16(g.a[i * 4 + 2] * 256), o + 26); }
const ni = g.i.length, cab = Buffer.from(JSON.stringify({ nv, ni, partes: [{ nome: 'nave', ini: 0, n: ni }] })), H = Buffer.alloc(4); H.writeUInt32LE(cab.length);
fs.writeFileSync(path.join(RAIZ, 'blood/nave.bin'), Buffer.concat([H, cab, aperta(Buffer.concat([b, Buffer.from(Uint32Array.from(g.i).buffer)]), [[0, nv, 7, 4], [nv * 28, ni / 3, 3, 4]])]));
// a frente do patamar, que no jogo em JavaScript é segurada pela própria malha, e o forro
w.push([-10.9, 10.9, -2.4, .44, -5, -.65], [-10.9, 10.9, -50.6, -2.4, 7.1, 7.5]);
const n = x => { const s = String(+(+x).toFixed(3) || 0); return /\./.test(s) ? s : s + '.0'; }, L = w.map(q => '(' + q.map(n).join(', ') + ')'), T = []; for (let i = 0; i < L.length; i += 3) T.push('    ' + L.slice(i, i + 3).join(', '));
fs.writeFileSync(new URL('../../blood/jogo/nave.blood', import.meta.url), `/// Gravado por pipeline/blood/nave.mjs a partir de pipeline/gerador/js/matriz.js: não edite aqui.
namespace jogo

/// Pisos, degraus, paredes, bancos e altar da Igreja Matriz: x0, x1, z0, z1, base e topo no lugar dela.
pub const IGREJA: [(f32, f32, f32, f32, f32, f32); ${w.length}] = [
${T.join(',\n')}
]
`); console.log(nv, 'pontos', ni / 3, 'triângulos', (fs.statSync(path.join(RAIZ, 'blood/nave.bin')).size / 1024).toFixed(0), 'KB', w.length, 'caixas');
