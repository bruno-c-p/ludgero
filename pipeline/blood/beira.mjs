// Onde nascem os tufos de grama da beira (canteiro central, calçada de grama, terra encostada na guia), com as contas de `celula`,
// em pipeline/gerador/js/veg_chao.js, para a versão em Blood:
//   node pipeline/blood/beira.mjs        grava game/blood/beira.bin
// Um byte a cada 25 cm: 0 é sem grama; até 199, menos um, é quanto o tufo fica acima do relevo, em centímetros;
// de 200 em diante é rua de terra: a metade diz até que sorteio nasce tufo ali (de 0 a 26), e ímpar é a beira de fora, medida do relevo.
import { acha } from '../gerador/acha.mjs';
import fs from 'node:fs'; import http from 'node:http'; import path from 'node:path'; import { createRequire } from 'node:module'; import { gzipSync } from 'node:zlib';
const RAIZ = path.resolve(new URL('../../game', import.meta.url).pathname);
const MIME = { html: 'text/html', js: 'text/javascript', json: 'application/json', webp: 'image/webp', css: 'text/css', wasm: 'application/wasm' };
const S = http.createServer((q, r) => {
  let u = decodeURIComponent(q.url.split('?')[0]); if (u.endsWith('/')) u += 'index.html'; const f = acha(u); if (!f) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': MIME[f.split('.').pop()] || 'application/octet-stream' }); r.end(fs.readFileSync(f));
}).listen(0, '127.0.0.1');
await new Promise(r => S.on('listening', r));
const nav = await createRequire('/usr/lib/node_modules/')('playwright').chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), pg = await nav.newPage({ viewport: { width: 320, height: 180 } });
pg.on('pageerror', e => console.log('ERRO', String(e.stack || e).slice(0, 600)));
await pg.goto(`http://127.0.0.1:${S.address().port}/?test`); await pg.waitForFunction('window.READY', null, { timeout: 200000 });
const txt = await pg.evaluate(async () => {
  window.PARADO = 1; const { W, H, surf, ground } = await import('/js/world.js'), { trecho, donoDe } = await import('/js/piso.js'), { canteiroPerto, larguraCanteiro } = await import('/js/praca_chao.js'), { hash2 } = await import('/js/core.js');
  const L = 512, tem = new Uint8Array(L * L), M = new Map();
  for (let j = 0; j < L; j++) for (let i = 0; i < L; i++) { let t = 0; for (let b = 1; b < 16 && !t; b += 2) for (let a = 1; a < 16 && !t; a += 2) { const s = surf(W.X0 + i * 16 + a, W.Z0 + j * 16 + b); t = s === 1 || s === 2 || s === 4 || s === 3 && W.urb(W.X0 + i * 16 + a, W.Z0 + j * 16 + b) ? 1 : 0; } if (t) for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) if (i + a >= 0 && j + b >= 0 && i + a < L && j + b < L) tem[(j + b) * L + i + a] = 1; }
  const D = (a, b) => { const k = b * 4096 + a; let v = M.get(k); if (v === undefined) { const X = W.X0 + a * 2 + .5, Z = W.Z0 + b * 2 + .5; M.set(k, v = surf(X, Z) || surf(X + 1, Z) || surf(X, Z + 1) || surf(X + 1, Z + 1) ? 0 : 200); } return v; };
  const mapa = (x, z) => { const u = (x - W.X0) / 2 - .5, v = (z - W.Z0) / 2 - .5, a = Math.floor(u), b = Math.floor(v), f = u - a, g = v - b; return ((D(a, b) * (1 - f) + D(a + 1, b) * f) * (1 - g) + (D(a, b + 1) * (1 - f) + D(a + 1, b + 1) * f) * g) / 255; };
  const qs = [], ds = [];
  for (let j = 0; j < L; j++) for (let i = 0; i < L; i++) {
    if (!tem[j * L + i]) continue; const x0 = W.X0 + i * 16, z0 = W.Z0 + j * 16, o = new Uint8Array(4096); let n = 0; const cant = canteiroPerto(x0 + 8, z0 + 8, 9.5);
    for (let b = 0; b < 64; b++) for (let a = 0; a < 64; a++) {
      const x = x0 + (a + .5) / 4, z = z0 + (b + .5) / 4, s = surf(x, z), e = hash2(i * 64 + a, j * 64 + b); let y; const lc = cant.length ? larguraCanteiro(cant, x, z) : -1;
      if (lc >= 0) { if (lc <= .05 || lc >= .95) continue; y = .171 + .045 * Math.sin(lc * Math.PI); }
      else if (s === 0) { if (!W.urb(x, z) || mapa(x, z) >= .6 || surf(x + .12, z) || surf(x - .12, z) || surf(x, z + .12) || surf(x, z - .12)) continue; const t = trecho(x, z), d = t ? t.e : 9; y = d < .12 ? .155 : d < .55 ? .15 - (d - .12) * .267 : d < 2.3 ? .035 - (d - .55) * .0086 : 0; }
      else if (s === 4) { const t = trecho(x, z, 1); if (!t || t.e < .24 || donoDe(t.r, t.u, Math.sign(t.o) || 1)[0] !== 6 || Math.abs(t.e - 1.2) < .30 + e * .25) continue; y = ground(x, z) - H(x, z); }
      else if (s === 3) { const t = trecho(x, z); if (!t || t.e < -.8 || !W.urb(x, z)) continue; const l = Math.floor(Math.min(1, (t.e + .8) * (.35 + 1.3 * hash2(Math.floor(x / .7), Math.floor(z / .7))) / .9) * 26); if (l < 1) continue; o[b * 64 + a] = 200 + l * 2 + (t.e > -.35 ? 1 : 0); n++; continue; }
      else continue;
      o[b * 64 + a] = 1 + Math.max(0, Math.min(198, Math.round((y - .006) * 100))); n++;
    }
    if (n) { qs.push(j * L + i); ds.push(o); }
  }
  const t = new Uint8Array(ds.length * 4096); ds.forEach((d, k) => t.set(d, k * 4096)); let s = ''; for (let k = 0; k < t.length; k += 32768) s += String.fromCharCode(...t.subarray(k, k + 32768)); return JSON.stringify([qs, btoa(s)]);
});
await nav.close(); S.close();
const [qs, b64] = JSON.parse(txt), d = Buffer.from(b64, 'base64');
// blocos de 64 m, cada um apertado sozinho: o jogo só abre os que estão perto. No começo vai a lista: coluna e linha do bloco, onde está e quantos bytes tem
const B = new Map(); let n = 0; qs.forEach((q, k) => {
  const i = q % 512, j = q / 512 | 0, c = (j >> 2) * 128 + (i >> 2); let o = B.get(c); if (!o) B.set(c, o = Buffer.alloc(65536));
  for (let b = 0; b < 64; b++) for (let a = 0; a < 64; a++) { const v = d[k * 4096 + b * 64 + a]; if (v) { n++; o[((j & 3) * 64 + b) * 256 + (i & 3) * 64 + a] = v; } }
});
const cab = Buffer.alloc(4 + B.size * 12), partes = [cab]; let at = cab.length, k = 4; cab.writeUInt32LE(B.size, 0);
for (const [c, o] of B) { const z = gzipSync(o, { level: 9 }); cab.writeUInt16LE(c % 128, k); cab.writeUInt16LE(c >> 7, k + 2); cab.writeUInt32LE(at, k + 4); cab.writeUInt32LE(z.length, k + 8); k += 12; at += z.length; partes.push(z); }
fs.writeFileSync(path.join(RAIZ, 'blood/beira.bin'), Buffer.concat(partes)); console.log(B.size, 'blocos,', n / 16 | 0, 'm² de grama,', (at / 1024).toFixed(0), 'KB');
