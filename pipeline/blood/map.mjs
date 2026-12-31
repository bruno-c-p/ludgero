import fs from 'fs'; import zlib from 'zlib'; import { createRequire } from 'module';
const { chromium } = createRequire(import.meta.url)('playwright'), D = new URL('../../game/data/', import.meta.url), read = f => fs.readFileSync(new URL(f, D)), inflate = b => b[0] === 31 && b[1] === 139 ? zlib.gunzipSync(b) : b;
const MAIN_ROAD = /primary|secondary|tertiary/, PLACES = [['Igreja Matriz São Ludgero', 13.6, -3.1], ['Pórtico', 2204, -928], ['Morro da Cruz', -1478, 5495.7]];
const centroid = p => { let x = 0, z = 0; for (let i = 0; i < p.length; i += 2) { x += p[i]; z += p[i + 1]; } return [x / p.length * 2, z / p.length * 2]; };
const d = JSON.parse(inflate(read('world.json'))), roads = [[], [], [], []], names = new Map();
for (const [roadClass, , surface, , bridge, name, p] of d.roads) {
  if (bridge && !MAIN_ROAD.test(roadClass)) roads[3].push(p);
  if (/service|unknown|footway|steps|path/.test(roadClass)) continue; const k = MAIN_ROAD.test(roadClass) ? 2 : surface === 3 ? 0 : 1; roads[k].push(p); if (!name) continue;
  let l = 0; for (let i = 2; i < p.length; i += 2) l += Math.hypot(p[i] - p[i - 2], p[i + 1] - p[i - 1]); const o = names.get(name); if (o && o.l >= l) continue;
  let s = l / 2, i = 2; for (; i < p.length - 2; i += 2) { const q = Math.hypot(p[i] - p[i - 2], p[i + 1] - p[i - 1]); if (s < q) break; s -= q; }
  const x = p[i] - p[i - 2], z = p[i + 1] - p[i - 1], q = Math.hypot(x, z) || 1; let a = Math.atan2(z, x); if (a > Math.PI / 2) a -= Math.PI; if (a < -Math.PI / 2) a += Math.PI; names.set(name, { nome: name, l, a, x: p[i - 2] + x / q * s, z: p[i - 1] + z / q * s, k });
}
const places = [...PLACES, ...d.parks.filter(p => p[0]).map(p => [p[0], ...centroid(p[2])])]; for (const [n, re] of [['Rua Coberta', /Teresinha M/], ['Museu da Colonização', /Museu da Col/]]) { const o = d.bld.find(o => re.test(o[9])); if (o) places.push([n, ...o[3]]); }

const S = 8192, c = inflate(read('surf.bin')), SZ = c.length / S, tiles = new Uint16Array(512 * SZ / 16), q = [], seen = new Map(); if (SZ % 512) throw new Error('surf.bin changed size');
for (let j = 0; j < SZ / 16; j++) for (let i = 0; i < 512; i++) {
  const t = c[j * 16 * S + i * 16], b = Buffer.alloc(128); let same = t < 9; for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const v = c[(j * 16 + y) * S + i * 16 + x]; if (v > 15) throw new Error('ground type above 15'); if (v !== t) same = false; b[y * 8 + (x >> 1)] |= v << (x & 1) * 4; }
  if (same) tiles[j * 512 + i] = t; else { const id = b.toString('latin1'); if (!seen.has(id)) { seen.set(id, 9 + q.length); q.push(b); } tiles[j * 512 + i] = seen.get(id); }
}
if (q.length > 65526) throw new Error('too many squares');

const n = await chromium.launch(), g = await n.newPage(), photo = Uint16Array.from(await g.evaluate(async ([u, height]) => { const i = new Image(); i.src = u; await i.decode(); const c = document.createElement('canvas'); c.width = 1024; c.height = height; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(i, 0, 0, 1024, height); const d = g.getImageData(0, 0, 1024, height).data, r = []; for (let k = 0; k < d.length; k += 4) r.push(Math.floor(d[k] * .07) | Math.floor(d[k + 1] * .1) << 5 | Math.floor(d[k + 2] * .08) << 10); return r; }, ['data:image/webp;base64,' + read('../blood/north/ground.webp').toString('base64'), SZ / 8])); await n.close();

const text = Buffer.from(JSON.stringify({ ruas: roads, lugares: places, nomes: [...names.values()].sort((a, b) => b.l - a.l) })), head = Uint32Array.of(0, text.length, q.length, 0), parts = [head, tiles, Buffer.concat(q), photo].map(p => Buffer.from(p.buffer ?? p, p.byteOffset, p.byteLength)); parts.push(text);
const all = Buffer.concat(parts); all.writeUInt32LE(all.length, 0); const z = zlib.gzipSync(all, { level: 9 }); fs.writeFileSync(new URL('../../game/blood/mapa.bin', import.meta.url), z); console.log('mapa.bin', z.length, 'unpacked', all.length, 'squares', q.length);
