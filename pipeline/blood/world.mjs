import { readFileSync, writeFileSync } from 'node:fs'; import { gunzipSync } from 'node:zlib'; import { pack } from '../pack.mjs'; import { medianRoads } from './medians.mjs';
const GAME = new URL('../../game/', import.meta.url), w = JSON.parse(readFileSync(new URL('data/world.json', GAME))), r = gunzipSync(readFileSync(new URL('data/roads.bin', GAME)));
const g = gunzipSync(readFileSync(new URL('data/height.bin', GAME))), CX = 2049, nh = g.length / 2, CZ = nh / CX, H = new Uint16Array(nh);
for (let z = 0, k = 0; z < CZ; z++) for (let x = 0, q = 0; x < CX; x++, k++) { const e = g[k] | g[k + nh] << 8; q += (e >> 1) ^ -(e & 1); H[k] = (z ? H[k - CX] : 0) + q; }
const heightAt = (x, z) => { const u = Math.min(CX - 1.001, Math.max(0, (x - w.X0) / 4)), v = Math.min(CZ - 1.001, Math.max(0, (z - w.Z0) / 4)), i = u | 0, j = v | 0, a = u - i, b = v - j, k = j * CX + i, [p, q, r, s] = [k, k + 1, k + CX, k + CX + 1].map(n => H[n] / 50); return a + b < 1 ? p + (q - p) * a + (r - p) * b : s + (r - s) * (1 - a) + (q - s) * (1 - b); };
const mm = x => +x.toFixed(3);
const floorAt = ([x, z], [bx, bz], D, alt = 0) => { const l = Math.hypot(bx - x, bz - z) + 1e-5, e = (bx - x) / l, s = (bz - z) / l, h = [[0, 0], [l, 0], [0, -D], [l, -D], [l / 2, 0]].map(([u, v]) => heightAt(x + e * u - s * v, z + s * u + e * v)), lo = Math.min(...h); return mm(Math.max(h[4] + .19, lo + (Math.max(...h) - lo) * .7 + .12) + alt); };
const corners = b => { const [x, z] = b[3], c = Math.cos(b[4]), s = Math.sin(b[4]), p = b[7] || !(b[8]?.length >= 8) ? [-1, -1, 1, -1, 1, 1, -1, 1].map((_, i, l) => i % 2 ? z + s * b[5] * l[i - 1] + c * b[6] * l[i] : x + c * b[5] * l[i] - s * b[6] * l[i + 1]) : b[8].flat(); const r = []; for (let i = 0; i + 1 < p.length; i += 2) r.push(mm(heightAt(p[i], p[i + 1]))); return r; };
const seam = (w.north.z - w.Z0) / 256, medians = medianRoads(w.roads), cut = (l, from, to) => l.slice(from, to);
const house = b => [b[0], b[1], 0, ...b.slice(3, 9), corners(b)];
const road = r => { if (!r[4]) return r; if (r.length > 11) throw Error('the road already uses position 11'); const q = r.slice(), p = r[6].flat(); q[11] = [heightAt(p[0], p[1]), heightAt(p.at(-2), p.at(-1))].map(mm); return Array.from(q, v => v ?? null); };
function save(name, curbs, part, inside) {
  let o = 0; const bl = [], curb = w.mesh.curb.filter(q => inside(q[1])).map(([i, j, offset, n]) => { const c = r.subarray(offset, offset + n * 8), l = [i, j, o, c.length / 8]; bl.push(c); o += c.length; return l; });
  const all = Buffer.concat(bl), [from, to] = part(w.roads.length, w.north.roads); writeFileSync(new URL(curbs, GAME), pack(all, [[0, all.length / 8, 4, 2]]));
  writeFileSync(new URL(name, GAME), JSON.stringify({ river: cut(w.river, ...part(w.river.length, w.north.river)), bld: cut(w.bld, ...part(w.bld.length, w.north.bld)).map(house), roads: cut(w.roads, from, to).map(road), cant: medians.filter(i => i >= from && i < to).map(i => i - from), mesh: { curb } }));
  console.log(name, curb.length, 'blocks,', all.length, 'bytes of curb');
}
save('blood/mundo.json', 'blood/guias.bin', (all, first) => [0, first], j => j >= seam);
save('blood/north/world.json', 'blood/north/curbs.bin', (all, first) => [first, all], j => j < seam);
const list = JSON.parse(readFileSync(new URL('arv/q/lista.json', GAME))).filter(q => q && typeof q === 'object' && !Array.isArray(q));
const cityBlocks = list.map(({ nome, c, r, bairro, tira, obras }) => ({ nome, c, r, y: mm(heightAt(...c)), ...bairro && { bairro: 1 }, ...tira && { tira }, obras: obras.map(({ a, b, D, cola, alt, solidos = [], fundo }) => {
  const o = { a, b }; if (cola) o.cola = 1; else o.y = floorAt(a, b, D, alt);
  if (solidos.length) o.solidos = solidos.map(v => { const q = v.slice(0, 6); if (cola && q.length > 5) { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) + 1e-5, e = (b[0] - a[0]) / l, s = (b[1] - a[1]) / l, x = (q[0] + q[1]) / 2, z = (q[2] + q[3]) / 2, y = heightAt(a[0] + e * x - s * z, a[1] + s * x + e * z); q[4] = mm(q[4] + y); q[5] = mm(q[5] + y); } return q; }); if (bairro && fundo?.length) o.fundo = fundo.map(v => v.slice(0, 7)); return o;
}) }));
writeFileSync(new URL('blood/quadras.json', GAME), JSON.stringify(cityBlocks)); console.log(cityBlocks.length, 'city blocks');
