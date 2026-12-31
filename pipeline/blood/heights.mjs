import { readFileSync } from 'node:fs'; import { gunzipSync } from 'node:zlib';
const GAME = new URL('../../game/', import.meta.url), w = JSON.parse(readFileSync(new URL('data/world.json', GAME)));
const g = gunzipSync(readFileSync(new URL('data/height.bin', GAME))), CX = 2049, nh = g.length / 2, CZ = nh / CX, H = new Uint16Array(nh);
for (let z = 0, k = 0; z < CZ; z++) for (let x = 0, q = 0; x < CX; x++, k++) { const e = g[k] | g[k + nh] << 8; q += (e >> 1) ^ -(e & 1); H[k] = (z ? H[k - CX] : 0) + q; }
export const heightAt = (x, z) => { const u = Math.min(CX - 1.001, Math.max(0, (x - w.X0) / 4)), v = Math.min(CZ - 1.001, Math.max(0, (z - w.Z0) / 4)), i = u | 0, j = v | 0, a = u - i, b = v - j, k = j * CX + i, [p, q, r, s] = [k, k + 1, k + CX, k + CX + 1].map(n => H[n] / 50); return a + b < 1 ? p + (q - p) * a + (r - p) * b : s + (r - s) * (1 - a) + (q - s) * (1 - b); };
