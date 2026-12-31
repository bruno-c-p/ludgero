import { readFileSync } from 'node:fs'; import { gunzipSync } from 'node:zlib';
export const { X0, Z0, north } = JSON.parse(readFileSync(new URL('../game/data/world.json', import.meta.url)));
const g = gunzipSync(readFileSync(new URL('../game/data/height.bin', import.meta.url))), CX = 2049, nh = g.length / 2, CZ = nh / CX, H = new Uint16Array(nh);
for (let z = 0, k = 0; z < CZ; z++) for (let x = 0, q = 0; x < CX; x++, k++) { const e = g[k] | g[k + nh] << 8; q += (e >> 1) ^ -(e & 1); H[k] = (z ? H[k - CX] : 0) + q; }
export const heightAt = (x, z) => { const u = Math.min(CX - 1.001, Math.max(0, (x - X0) / 4)), v = Math.min(CZ - 1.001, Math.max(0, (z - Z0) / 4)), i = u | 0, j = v | 0, a = u - i, b = v - j, k = j * CX + i, [p, q, r, s] = [k, k + 1, k + CX, k + CX + 1].map(n => H[n] / 50); return a + b < 1 ? p + (q - p) * a + (r - p) * b : s + (r - s) * (1 - a) + (q - s) * (1 - b); };
export const mm = x => +x.toFixed(3);
export const floorAt = ([x, z], [bx, bz], D, alt = 0) => { const l = Math.hypot(bx - x, bz - z) + 1e-5, e = (bx - x) / l, s = (bz - z) / l, h = [[0, 0], [l, 0], [0, -D], [l, -D], [l / 2, 0]].map(([u, v]) => heightAt(x + e * u - s * v, z + s * u + e * v)), lo = Math.min(...h); return mm(Math.max(h[4] + .19, lo + (Math.max(...h) - lo) * .7 + .12) + alt); };
