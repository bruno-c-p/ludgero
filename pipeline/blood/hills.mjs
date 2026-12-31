import fs from 'node:fs'; import { gunzipSync } from 'node:zlib';
const GAME = new URL('../../game/', import.meta.url), D = JSON.parse(fs.readFileSync(new URL('data/world.json', GAME))), g = gunzipSync(fs.readFileSync(new URL('data/height.bin', GAME)));
const core = fs.readFileSync(new URL('../gerador/js/core.js', import.meta.url), 'utf8').split('\n'), extract = r => { const i = core.findIndex(l => r.test(l)); if (i < 0) throw Error('core.js changed: ' + r); let t = core[i], n = i; while ((t.match(/\{/g) || []).length > (t.match(/\}/g) || []).length) t += '\n' + core[++n]; return t.replace(/^export /, ''); };
const { clamp, lerp, sstep, hash2, fbm } = new Function([/^export const clamp/, /^export const lerp/, /^export const sstep/, /^export function hash2/, /^export (const|function) rng/, /^const PERM/, /^const g = /, /^export function pnoise/, /^export function fbm/].map(extract).join('\n') + '\nreturn { clamp, lerp, sstep, hash2, fbm };')();
const N = D.N, NZ = D.NZ || N, H = new Uint16Array(N * NZ); if (g.length !== N * NZ * 2) throw Error('height.bin does not match world.json');
for (let z = 0, k = 0; z < NZ; z++) for (let x = 0, q = 0; x < N; x++, k++) { const e = g[k] | g[k + N * NZ] << 8; q += (e >> 1) ^ -(e & 1); H[k] = (z ? H[k - N] : 0) + q; }
const heightAt = (x, z) => { const u = clamp((x - D.X0) / 4, 0, N - 1.001), v = clamp((z - D.Z0) / 4, 0, NZ - 1.001), i = u | 0, j = v | 0, a = u - i, b = v - j, k = j * N + i, [p, q, r, s] = [k, k + 1, k + N, k + N + 1].map(n => H[n] / 50); return a + b < 1 ? p + (q - p) * a + (r - p) * b : s + (r - s) * (1 - a) + (q - s) * (1 - b); };
const A = D.longe, rows = A.length / 97, north = D.far[1], south = north + (rows - 1) * 125;
const terrainAt = (x, z) => { const u = clamp((x + 6000) / 125, 0, 95.99), v = clamp((z - north) / 125, 0, rows - 1.01), i = u | 0, j = v | 0, f = u - i, g = v - j, q = j * 97 + i; return lerp(lerp(A[q], A[q + 1], f), lerp(A[q + 97], A[q + 98], f), g); };
const rings = [-6, 90, 180, 260, 380, 500, 600, 760, 930, 1100, 1300, 1550, 1800, ...Array.from({ length: 30 }, (_, i) => 2040 + i * 240)], per = 400, mx = (N - 1) * 2, mz = (NZ - 1) * 2, cx = D.X0 + mx, cz = D.Z0 + mz, spread = v => v * (.6 + .4 * Math.abs(v) ** 6);
const b = Buffer.alloc(8 + rings.length * (per + 1) * 3); b.writeUInt32LE(rings.length, 0); b.writeUInt32LE(per, 4); let o = 8;
for (let r = 0; r < rings.length; r++) for (let k = 0; k <= per; k++) {
  const t = (k % per) / per * 4, sd = Math.floor(t), f = (t - sd) * 2 - 1, e = [[f, -1], [1, f], [-f, 1], [-1, -f]][sd], L = rings[r], bx = cx + e[0] * (mx - 2), bz = cz + e[1] * (mz - 2), ox = bx + spread(e[0]) * L, oz = bz + spread(e[1]) * L;
  const n = fbm(ox / 9000 + 9.5, oz / 9000 + 9.5, 4, 4), ns = fbm(ox / 3000 + 9.5, oz / 3000 + 9.5, 4, 2), west = sstep(.1, 1, -(ox - cx) / 9000) * sstep(3500, 9000, L);
  const hill = 150 + n * 520 + ns * 260 * sstep(0, 1500, L) + sstep(1500, 9000, L) * 260 + west * 700 + (Math.abs(fbm(ox / 6000 + 9.5, oz / 6000 + 9.5, 4, 3)) - .12) * -420 * sstep(1100, 3500, L);
  const realness = sstep(0, 500, Math.min(5900 - Math.abs(ox), oz - north - 100, south - 100 - oz)), gully = (1 - Math.abs(fbm(ox / 1700 + 3.5, oz / 1700 + 3.5, 8, 3)) * 2.6 - .45) * 150 * sstep(300, 2600, L) * (1 - realness);
  const y = lerp(heightAt(bx, bz) - (r ? 0 : 5), lerp(Math.max(30, hill + gully), terrainAt(ox, oz), realness), sstep(-6, 260, L)), s = .6 + n * .5 + (hash2(k, r) - .5) * .12;
  b.writeInt16LE(clamp(Math.round(y * 16), -32768, 32767), o); b[o + 2] = clamp(Math.round(s * 128), 0, 255); o += 3;
}
fs.writeFileSync(new URL('blood/serra.bin', GAME), b); console.log(rings.length, 'rings of', per, '·', b.length, 'bytes');
