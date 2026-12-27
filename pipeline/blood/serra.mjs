// As montanhas em volta do mapa, pela conta de pipeline/gerador/js/world.js, para a versão em Blood:
//   node pipeline/blood/serra.mjs        grava game/blood/serra.bin
// Vai só a altura (16 bits, 1/16 m) e o tom do mato (8 bits) de cada ponto: os anéis blood/jogo/serra.blood refaz pela mesma conta.
// O mapa pode ser mais comprido que largo. Perto dele a montanha segue o relevo de verdade, da grade `longe` do world.json, e mais além é inventada.
import fs from 'node:fs'; import { gunzipSync } from 'node:zlib';
const JOGO = new URL('../../game/', import.meta.url), D = JSON.parse(fs.readFileSync(new URL('data/world.json', JOGO))), g = gunzipSync(fs.readFileSync(new URL('data/height.bin', JOGO)));
// as contas de ruído são as do gerador, tiradas do texto dele: core.js inteiro só abre num navegador
const nucleo = fs.readFileSync(new URL('../gerador/js/core.js', import.meta.url), 'utf8').split('\n'), acha = r => { const i = nucleo.findIndex(l => r.test(l)); if (i < 0) throw Error('core.js mudou: ' + r); let t = nucleo[i], n = i; while ((t.match(/\{/g) || []).length > (t.match(/\}/g) || []).length) t += '\n' + nucleo[++n]; return t.replace(/^export /, ''); };
const { clamp, lerp, sstep, hash2, fbm } = new Function([/^export const clamp/, /^export const lerp/, /^export const sstep/, /^export function hash2/, /^export (const|function) rng/, /^const PERM/, /^const g = /, /^export function pnoise/, /^export function fbm/].map(acha).join('\n') + '\nreturn { clamp, lerp, sstep, hash2, fbm };')();
const N = D.N, NZ = D.NZ || N, H = new Uint16Array(N * NZ); if (g.length !== N * NZ * 2) throw Error('height.bin não bate com world.json');
for (let z = 0, k = 0; z < NZ; z++) for (let x = 0, q = 0; x < N; x++, k++) { const e = g[k] | g[k + N * NZ] << 8; q += (e >> 1) ^ -(e & 1); H[k] = (z ? H[k - N] : 0) + q; }
const altura = (x, z) => { const u = clamp((x - D.X0) / 4, 0, N - 1.001), v = clamp((z - D.Z0) / 4, 0, NZ - 1.001), i = u | 0, j = v | 0, a = u - i, b = v - j, k = j * N + i, [p, q, r, s] = [k, k + 1, k + N, k + N + 1].map(n => H[n] / 50); return a + b < 1 ? p + (q - p) * a + (r - p) * b : s + (r - s) * (1 - a) + (q - s) * (1 - b); };
// grade de 125 m que começa em -6000 e vai até 6000, ou até onde `longe` tiver linhas
const A = D.longe, linhas = A.length / 97, sul = -6000 + (linhas - 1) * 125;
const relevo = (x, z) => { const u = clamp((x + 6000) / 125, 0, 95.99), v = clamp((z + 6000) / 125, 0, linhas - 1.01), i = u | 0, j = v | 0, f = u - i, g = v - j, q = j * 97 + i; return lerp(lerp(A[q], A[q + 1], f), lerp(A[q + 97], A[q + 98], f), g); };
const aneis = [-6, 90, 180, 260, 380, 500, 600, 760, 930, 1100, 1300, 1550, 1800, ...Array.from({ length: 30 }, (_, i) => 2040 + i * 240)], per = 400, mx = (N - 1) * 2, mz = (NZ - 1) * 2, cx = D.X0 + mx, cz = D.Z0 + mz, lado = v => v * (.6 + .4 * Math.abs(v) ** 6);
const b = Buffer.alloc(8 + aneis.length * (per + 1) * 3); b.writeUInt32LE(aneis.length, 0); b.writeUInt32LE(per, 4); let o = 8;
for (let r = 0; r < aneis.length; r++) for (let k = 0; k <= per; k++) {
  const t = (k % per) / per * 4, sd = Math.floor(t), f = (t - sd) * 2 - 1, e = [[f, -1], [1, f], [-f, 1], [-1, -f]][sd], L = aneis[r], bx = cx + e[0] * (mx - 2), bz = cz + e[1] * (mz - 2), ox = bx + lado(e[0]) * L, oz = bz + lado(e[1]) * L;
  const n = fbm(ox / 9000 + 9.5, oz / 9000 + 9.5, 4, 4), ns = fbm(ox / 3000 + 9.5, oz / 3000 + 9.5, 4, 2), oeste = sstep(.1, 1, -(ox - cx) / 9000) * sstep(3500, 9000, L);
  const morro = 150 + n * 520 + ns * 260 * sstep(0, 1500, L) + sstep(1500, 9000, L) * 260 + oeste * 700 + (Math.abs(fbm(ox / 6000 + 9.5, oz / 6000 + 9.5, 4, 3)) - .12) * -420 * sstep(1100, 3500, L);
  const real = sstep(0, 500, Math.min(5900 - Math.max(Math.abs(ox), -oz), sul - 100 - oz)), sulco = (1 - Math.abs(fbm(ox / 1700 + 3.5, oz / 1700 + 3.5, 8, 3)) * 2.6 - .45) * 150 * sstep(300, 2600, L) * (1 - real);
  const y = lerp(altura(bx, bz) - (r ? 0 : 5), lerp(Math.max(30, morro + sulco), relevo(ox, oz), real), sstep(-6, 260, L)), s = .6 + n * .5 + (hash2(k, r) - .5) * .12;
  b.writeInt16LE(clamp(Math.round(y * 16), -32768, 32767), o); b[o + 2] = clamp(Math.round(s * 128), 0, 255); o += 3;
}
fs.writeFileSync(new URL('blood/serra.bin', JOGO), b); console.log(aneis.length, 'anéis de', per, '·', b.length, 'bytes');
